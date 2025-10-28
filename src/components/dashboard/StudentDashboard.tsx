import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ProfileSetup from "./student/ProfileSetup";
import CompatibilitySurvey from "./student/CompatibilitySurvey";
import RoommateMatches from "./student/RoommateMatches";
import RoommateRequests from "./student/RoommateRequests";
import RoomAllocation from "./student/RoomAllocation";

const StudentDashboard = () => {
  const [hasProfile, setHasProfile] = useState(false);
  const [hasSurvey, setHasSurvey] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkProfileAndSurvey();
  }, []);

  const checkProfileAndSurvey = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("user_id", user.id)
      .single();

    const { data: survey } = await supabase
      .from("survey_responses")
      .select("*")
      .eq("user_id", user.id)
      .single();

    setHasProfile(!!profile);
    setHasSurvey(!!survey);
    setLoading(false);
  };

  if (loading) {
    return <div className="p-8">Loading...</div>;
  }

  if (!hasProfile) {
    return (
      <div className="container mx-auto p-8">
        <ProfileSetup onComplete={() => setHasProfile(true)} />
      </div>
    );
  }

  if (!hasSurvey) {
    return (
      <div className="container mx-auto p-8">
        <CompatibilitySurvey onComplete={() => setHasSurvey(true)} />
      </div>
    );
  }

  return (
    <div className="container mx-auto p-8">
      <Tabs defaultValue="matches" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="matches">Find Roommates</TabsTrigger>
          <TabsTrigger value="requests">My Requests</TabsTrigger>
          <TabsTrigger value="allocation">My Room</TabsTrigger>
          <TabsTrigger value="profile">Profile</TabsTrigger>
        </TabsList>

        <TabsContent value="matches" className="mt-6">
          <RoommateMatches />
        </TabsContent>

        <TabsContent value="requests" className="mt-6">
          <RoommateRequests />
        </TabsContent>

        <TabsContent value="allocation" className="mt-6">
          <RoomAllocation />
        </TabsContent>

        <TabsContent value="profile" className="mt-6">
          <div className="space-y-6">
            <ProfileSetup onComplete={() => {}} />
            <CompatibilitySurvey onComplete={() => {}} />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default StudentDashboard;
