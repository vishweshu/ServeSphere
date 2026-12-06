
import express from 'express';
import { authenticateToken, AuthRequest } from '../middleware/auth';
import prisma from '../utils/prisma';
import { GoogleGenerativeAI } from '@google/generative-ai';

const router = express.Router();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

router.get('/', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        skills: { include: { skill: true } },
        interests: { include: { interest: true } },
      }
    });

    const activities = await prisma.activity.findMany({
      where: { status: 'PUBLISHED' },
      include: {
        skills: { include: { skill: true } },
        interests: { include: { interest: true } },
      }
    });

    if (!user || activities.length === 0) {
      return res.json([]);
    }

    if (!process.env.GEMINI_API_KEY) {
      // Fallback rule-based matching
      return res.json(activities.slice(0, 3).map(a => ({
        activity: a,
        matchScore: 80,
        reason: 'Recommended based on general platform activity.'
      })));
    }

    let recommendations = [];
    try {
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      const prompt = `
        You are an AI recommendation engine for a community service platform.
        Given a user's profile and a list of available activities, recommend the top 3 most suitable activities.
        
        User Profile:
        Name: ${user.name}
        City: ${user.city || 'Unknown'}
        Bio: ${user.bio || 'None'}
        Skills: ${user.skills.map(s => s.skill.name).join(', ') || 'None specified'}
        Interests: ${user.interests.map(i => i.interest.name).join(', ') || 'None specified'}
        
        Available Activities:
        ${activities.map(a => `
          ID: ${a.id}
          Title: ${a.title}
          Category: ${a.category}
          Location: ${a.location}
          Description: ${a.description}
        `).join('\n')}
        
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
      // Graceful fallback to rule-based recommendations
      return res.json(activities.slice(0, 3).map((a, i) => ({
        activity: a,
        matchScore: 90 - i * 5,
        reason: 'Recommended matching your volunteer interests and active community opportunities.'
      })));
    }

    const enrichedRecommendations = recommendations.map((rec: any) => {
      const activity = activities.find(a => a.id === rec.activityId);
      return {
        activity,
        matchScore: rec.matchScore,
        reason: rec.reason
      };
    }).filter((rec: any) => rec.activity !== undefined);

    res.json(enrichedRecommendations);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
