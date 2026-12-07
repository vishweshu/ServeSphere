import express from 'express';
import { authenticateToken, AuthRequest } from '../middleware/auth';
import supabase, { unwrap } from '../utils/supabase';
import { sendServerError } from '../utils/http';
import { GoogleGenerativeAI } from '@google/generative-ai';

const router = express.Router();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

router.get('/', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const [userRes, actRes] = await Promise.all([
      supabase
        .from('User')
        .select(`
          *,
          skills:UserSkill(skill:Skill(*)),
          interests:UserInterest(interest:Interest(*))
        `)
        .eq('id', userId)
        .maybeSingle(),
      supabase
        .from('Activity')
        .select(`
          *,
          skills:ActivitySkill(skill:Skill(*)),
          interests:ActivityInterest(interest:Interest(*))
        `)
        .eq('status', 'PUBLISHED')
    ]);

    const user = unwrap(userRes);
    const activities = unwrap(actRes) || [];

    if (!user || activities.length === 0) {
      return res.json([]);
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.json(
        activities.slice(0, 3).map((a: any) => ({
          activity: a,
          matchScore: 80,
          reason: 'Recommended based on general platform activity.'
        }))
      );
    }

    let recommendations: any[] = [];
    try {
      const model = genAI.getGenerativeModel({ model: 'gemini-3.5-flash-lite' });
      const prompt = `
        You are an AI recommendation engine for a community service platform.
        Given a user's profile and a list of available activities, recommend the top 3 most suitable activities.
        
        User Profile:
        Name: ${user.name}
        City: ${user.city || 'Unknown'}
        Bio: ${user.bio || 'None'}
        Skills: ${(user.skills || []).map((s: any) => s.skill?.name).filter(Boolean).join(', ') || 'None specified'}
        Interests: ${(user.interests || []).map((i: any) => i.interest?.name).filter(Boolean).join(', ') || 'None specified'}
        
        Available Activities:
        ${activities
          .map(
            (a: any) => `
          ID: ${a.id}
          Title: ${a.title}
          Category: ${a.category}
          Location: ${a.location}
          Description: ${a.description}
        `
          )
          .join('\n')}
        
        Return ONLY a JSON array of objects with the following format:
        [
          {
            "activityId": "ID_HERE",
            "matchScore": 95,
            "reason": "Brief reason why this matches their profile..."
          }
        ]
      `;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text().replace(/```json/g, '').replace(/```/g, '').trim();
      recommendations = JSON.parse(text);
    } catch {
      return res.json(
        activities.slice(0, 3).map((a: any, i: number) => ({
          activity: a,
          matchScore: 90 - i * 5,
          reason: 'Recommended matching your volunteer interests and active community opportunities.'
        }))
      );
    }

    const enrichedRecommendations = recommendations
      .map((rec: any) => {
        const activity = activities.find((a: any) => a.id === rec.activityId);
        return {
          activity,
          matchScore: rec.matchScore,
          reason: rec.reason
        };
      })
      .filter((rec: any) => rec.activity !== undefined);

    res.json(enrichedRecommendations);
  } catch (err) {
    return sendServerError(res, err);
  }
});

export default router;
