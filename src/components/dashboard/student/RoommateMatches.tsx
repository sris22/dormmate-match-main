import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Heart, Search } from "lucide-react";

interface Match {
  id: string;
  full_name: string;
  student_id: string;
  department: string;
  year_of_study: number;
  bio: string;
  compatibility: number;
  shared_preferences: string[];
}

const RoommateMatches = () => {
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchId, setSearchId] = useState("");
  const { toast } = useToast();

  useEffect(() => {
    loadMatches();
  }, []);

  const loadMatches = async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: mySurvey } = await supabase
        .from("survey_responses")
        .select("*")
        .eq("user_id", user.id)
        .single();

      if (!mySurvey) {
        toast({
          title: "Complete your survey",
          description: "Please complete the compatibility survey first.",
        });
        return;
      }

      const { data: allSurveys } = await supabase
        .from("survey_responses")
        .select(`
          user_id,
          sleep_schedule,
          cleanliness,
          study_habits,
          social_preference,
          substances,
          hobbies
        `)
        .neq("user_id", user.id);

      if (!allSurveys) return;

      const matchesWithProfiles = await Promise.all(
        allSurveys.map(async (survey) => {
          const { data: profile } = await supabase
            .from("profiles")
            .select("*")
            .eq("user_id", survey.user_id)
            .single();

          if (!profile) return null;

          const compatibility = calculateCompatibility(mySurvey, survey);
          const sharedPreferences = getSharedPreferences(mySurvey, survey);

          return {
            id: profile.user_id,
            full_name: profile.full_name,
            student_id: profile.student_id,
            department: profile.department,
            year_of_study: profile.year_of_study,
            bio: profile.bio || "",
            compatibility,
            shared_preferences: sharedPreferences,
          };
        })
      );

      const validMatches = matchesWithProfiles
        .filter((m): m is Match => m !== null)
        .sort((a, b) => b.compatibility - a.compatibility)
        .slice(0, 10);

      setMatches(validMatches);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const calculateCompatibility = (survey1: any, survey2: any): number => {
    let score = 0;
    const weights = {
      sleep_schedule: 20,
      cleanliness: 20,
      study_habits: 15,
      social_preference: 20,
      substances: 25,
    };

    if (survey1.sleep_schedule === survey2.sleep_schedule) score += weights.sleep_schedule;
    if (survey1.cleanliness === survey2.cleanliness) score += weights.cleanliness;
    if (survey1.study_habits === survey2.study_habits) score += weights.study_habits;
    if (survey1.social_preference === survey2.social_preference) score += weights.social_preference;
    if (survey1.substances === survey2.substances) score += weights.substances;

    return score;
  };

  const getSharedPreferences = (survey1: any, survey2: any): string[] => {
    const shared: string[] = [];
    
    if (survey1.sleep_schedule === survey2.sleep_schedule) {
      shared.push(`Both ${survey1.sleep_schedule.replace("_", " ")}`);
    }
    if (survey1.cleanliness === survey2.cleanliness) {
      shared.push(`Both ${survey1.cleanliness.replace("_", " ")}`);
    }
    if (survey1.social_preference === survey2.social_preference) {
      shared.push(`Both ${survey1.social_preference.replace("_", " ")}`);
    }

    return shared;
  };

  const sendRequest = async (receiverId: string, receiverName: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { error } = await supabase
        .from("roommate_requests")
        .insert({
          sender_id: user.id,
          receiver_id: receiverId,
          message: `Hi! I think we'd be great roommates based on our compatibility!`,
        });

      if (error) throw error;

      toast({
        title: "Request sent!",
        description: `Your roommate request has been sent to ${receiverName}.`,
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const searchByStudentId = async () => {
    if (!searchId.trim()) return;

    setLoading(true);
    try {
      const { data: profile } = await supabase
        .from("profiles")
        .select("*")
        .eq("student_id", searchId.trim())
        .single();

      if (!profile) {
        toast({
          title: "Not found",
          description: "No student found with that ID.",
          variant: "destructive",
        });
        return;
      }

      const { data: { user } } = await supabase.auth.getUser();
      if (user?.id === profile.user_id) {
        toast({
          title: "Invalid search",
          description: "You cannot send a request to yourself.",
          variant: "destructive",
        });
        return;
      }

      await sendRequest(profile.user_id, profile.full_name);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
      setSearchId("");
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Search by Student ID</CardTitle>
          <CardDescription>Know a friend? Send them a request directly</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <Input
              placeholder="Enter student ID..."
              value={searchId}
              onChange={(e) => setSearchId(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && searchByStudentId()}
            />
            <Button onClick={searchByStudentId}>
              <Search className="h-4 w-4 mr-2" />
              Search
            </Button>
          </div>
        </CardContent>
      </Card>

      <h2 className="text-2xl font-bold">Your Top Matches</h2>
      
      <div className="grid gap-6">
        {matches.map((match) => (
          <Card key={match.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle>{match.full_name}</CardTitle>
                  <CardDescription>
                    {match.department} • Year {match.year_of_study} • ID: {match.student_id}
                  </CardDescription>
                </div>
                <Badge
                  variant={match.compatibility >= 80 ? "default" : "secondary"}
                  className="text-lg px-4 py-1"
                >
                  {match.compatibility}% Match
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {match.bio && (
                <p className="text-sm text-muted-foreground">{match.bio}</p>
              )}
              
              {match.shared_preferences.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {match.shared_preferences.map((pref, i) => (
                    <Badge key={i} variant="outline">
                      {pref}
                    </Badge>
                  ))}
                </div>
              )}

              <Button
                onClick={() => sendRequest(match.id, match.full_name)}
                className="w-full"
              >
                <Heart className="h-4 w-4 mr-2" />
                Send Roommate Request
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default RoommateMatches;
