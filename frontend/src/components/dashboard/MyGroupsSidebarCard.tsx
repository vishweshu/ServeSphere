import React from 'react';
import { Link } from 'react-router-dom';
import { Users, ArrowRight } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/Card';
import { Button } from '@/components/Button';

interface MyGroupsSidebarCardProps {
  groups: any[];
  isLoading: boolean;
}

export const MyGroupsSidebarCard: React.FC<MyGroupsSidebarCardProps> = ({
  groups,
  isLoading
}) => {
  return (
    <Card className="border-emerald-500/20 glass-card">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <div>
          <CardTitle className="text-base flex items-center gap-2">
            <Users className="w-4 h-4 text-emerald-600" /> My Communities
          </CardTitle>
          <CardDescription className="text-xs">Your joined volunteer communities</CardDescription>
        </div>
        <Link to="/communities">
          <Button variant="ghost" size="sm" className="text-xs text-primary -mr-2">Explore</Button>
        </Link>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="py-4 text-center text-xs text-muted-foreground">Loading communities...</div>
        ) : !groups || groups.length === 0 ? (
          <div className="text-center py-6 space-y-2">
            <Users className="w-8 h-8 text-muted-foreground/40 mx-auto" />
            <p className="text-xs text-muted-foreground">You haven't joined any communities yet.</p>
            <Link to="/communities">
              <Button variant="outline" size="sm" className="text-xs mt-1">Browse Communities</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-2.5">
            {groups.map((g: any) => (
              <Link key={g.id} to={`/communities/${g.id}`} className="block">
                <div className="p-3 rounded-xl border bg-card/60 hover:bg-muted/40 transition-colors flex items-center justify-between group glass-panel">
                  <div className="min-w-0 pr-2">
                    <h5 className="font-semibold text-xs text-foreground group-hover:text-emerald-600 truncate">{g.name}</h5>
                    <span className="text-[10px] text-muted-foreground">{g.category || 'General'}</span>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-muted-foreground group-hover:text-emerald-600 shrink-0" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default MyGroupsSidebarCard;
