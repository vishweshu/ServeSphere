import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/Card';
import { Button } from '@/components/Button';

interface RecommendedActivitiesCardProps {
  recommendations: any[];
  isLoading: boolean;
}

export const RecommendedActivitiesCard: React.FC<RecommendedActivitiesCardProps> = ({
  recommendations,
  isLoading
}) => {
  return (
    <Card className="border-primary/20 glass-card">
      <CardHeader className="pb-3">
        <div className="flex items-center space-x-2">
          <Sparkles className="h-5 w-5 text-primary" />
          <CardTitle className="text-base">Recommended for You</CardTitle>
        </div>
        <CardDescription className="text-xs">Personalized volunteer opportunities matched with your interests.</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="text-center py-6 text-muted-foreground animate-pulse text-xs">Analyzing opportunities...</div>
        ) : recommendations && recommendations.length > 0 ? (
          <div className="grid sm:grid-cols-2 gap-4">
            {recommendations.slice(0, 2).map((rec: any, idx: number) => (
              <Card key={idx} className="bg-muted/30 flex flex-col border glass-panel">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm line-clamp-1">{rec.activity.title}</CardTitle>
                  <div className="text-xs font-bold text-primary">Match: {rec.matchScore}%</div>
                </CardHeader>
                <CardContent className="pb-2 flex-1">
                  <p className="text-xs text-muted-foreground line-clamp-2">{rec.reason}</p>
                </CardContent>
                <CardFooter>
                  <Link to={`/activities/${rec.activity.id}`} className="w-full">
                    <Button variant="secondary" size="sm" className="w-full text-xs">View Activity</Button>
                  </Link>
                </CardFooter>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-6 text-muted-foreground text-xs">
            Update your profile with skills to unlock tailored recommendations.
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default RecommendedActivitiesCard;
