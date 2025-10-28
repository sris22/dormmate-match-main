import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";

interface CompatibilitySurveyProps {
  onComplete: () => void;
}

const CompatibilitySurvey = ({ onComplete }: CompatibilitySurveyProps) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    sleep_schedule: "",
    cleanliness: "",
    study_habits: "",
    social_preference: "",
    substances: "",
    hobbies: [] as string[],
    additional_notes: "",
  });
  const { toast } = useToast();

  const hobbiesOptions = ["Gaming", "Music", "Sports", "Reading", "Cooking", "Art", "Programming", "Fitness"];

  useEffect(() => {
    loadSurvey();
  }, []);

  const loadSurvey = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data: survey } = await supabase
      .from("survey_responses")
      .select("*")
      .eq("user_id", user.id)
      .single();

    if (survey) {
      setFormData({
        sleep_schedule: survey.sleep_schedule || "",
        cleanliness: survey.cleanliness || "",
        study_habits: survey.study_habits || "",
        social_preference: survey.social_preference || "",
        substances: survey.substances || "",
        hobbies: survey.hobbies || [],
        additional_notes: survey.additional_notes || "",
      });
    }
  };

  const handleHobbyToggle = (hobby: string) => {
    setFormData(prev => ({
      ...prev,
      hobbies: prev.hobbies.includes(hobby)
        ? prev.hobbies.filter(h => h !== hobby)
        : [...prev.hobbies, hobby]
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const { error } = await supabase
        .from("survey_responses")
        .upsert({
          user_id: user.id,
          sleep_schedule: formData.sleep_schedule as any,
          cleanliness: formData.cleanliness as any,
          study_habits: formData.study_habits as any,
          social_preference: formData.social_preference as any,
          substances: formData.substances as any,
          hobbies: formData.hobbies,
          additional_notes: formData.additional_notes,
        });

      if (error) throw error;

      toast({
        title: "Survey completed!",
        description: "Your preferences have been saved successfully.",
      });

      onComplete();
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

  return (
    <Card>
      <CardHeader>
        <CardTitle>Compatibility Survey</CardTitle>
        <CardDescription>
          Help us find your perfect roommate by answering these questions
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-3">
            <Label>Sleep Schedule</Label>
            <RadioGroup
              value={formData.sleep_schedule}
              onValueChange={(value) =>
                setFormData({ ...formData, sleep_schedule: value })
              }
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="early_bird" id="early_bird" />
                <Label htmlFor="early_bird">Early Bird (Sleep before 10 PM)</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="night_owl" id="night_owl" />
                <Label htmlFor="night_owl">Night Owl (Sleep after midnight)</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="flexible" id="flexible" />
                <Label htmlFor="flexible">Flexible</Label>
              </div>
            </RadioGroup>
          </div>

          <div className="space-y-3">
            <Label>Cleanliness Habits</Label>
            <RadioGroup
              value={formData.cleanliness}
              onValueChange={(value) =>
                setFormData({ ...formData, cleanliness: value })
              }
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="very_tidy" id="very_tidy" />
                <Label htmlFor="very_tidy">Very Tidy</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="moderately_tidy" id="moderately_tidy" />
                <Label htmlFor="moderately_tidy">Moderately Tidy</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="relaxed" id="relaxed" />
                <Label htmlFor="relaxed">Relaxed</Label>
              </div>
            </RadioGroup>
          </div>

          <div className="space-y-3">
            <Label>Study Habits</Label>
            <RadioGroup
              value={formData.study_habits}
              onValueChange={(value) =>
                setFormData({ ...formData, study_habits: value })
              }
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="in_room" id="in_room" />
                <Label htmlFor="in_room">Prefer studying in room</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="library" id="library" />
                <Label htmlFor="library">Prefer studying in library</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="common_areas" id="common_areas" />
                <Label htmlFor="common_areas">Prefer common areas</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="mixed" id="mixed" />
                <Label htmlFor="mixed">Mixed / Flexible</Label>
              </div>
            </RadioGroup>
          </div>

          <div className="space-y-3">
            <Label>Social Preference</Label>
            <RadioGroup
              value={formData.social_preference}
              onValueChange={(value) =>
                setFormData({ ...formData, social_preference: value })
              }
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="very_quiet" id="very_quiet" />
                <Label htmlFor="very_quiet">Very Quiet (minimal interaction)</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="moderate" id="moderate" />
                <Label htmlFor="moderate">Moderate</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="social" id="social" />
                <Label htmlFor="social">Social (occasional friends over)</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="very_social" id="very_social" />
                <Label htmlFor="very_social">Very Social (frequent gatherings)</Label>
              </div>
            </RadioGroup>
          </div>

          <div className="space-y-3">
            <Label>Smoking/Drinking Preferences</Label>
            <RadioGroup
              value={formData.substances}
              onValueChange={(value) =>
                setFormData({ ...formData, substances: value })
              }
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="no_smoking_drinking" id="no_smoking_drinking" />
                <Label htmlFor="no_smoking_drinking">No smoking or drinking</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="occasional" id="occasional" />
                <Label htmlFor="occasional">Occasional</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="regular" id="regular" />
                <Label htmlFor="regular">Regular</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="prefer_not_say" id="prefer_not_say" />
                <Label htmlFor="prefer_not_say">Prefer not to say</Label>
              </div>
            </RadioGroup>
          </div>

          <div className="space-y-3">
            <Label>Hobbies & Interests (select all that apply)</Label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {hobbiesOptions.map((hobby) => (
                <div key={hobby} className="flex items-center space-x-2">
                  <Checkbox
                    id={hobby}
                    checked={formData.hobbies.includes(hobby)}
                    onCheckedChange={() => handleHobbyToggle(hobby)}
                  />
                  <Label htmlFor={hobby} className="cursor-pointer">{hobby}</Label>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="additional_notes">Additional Notes</Label>
            <Textarea
              id="additional_notes"
              rows={3}
              placeholder="Any other preferences or information..."
              value={formData.additional_notes}
              onChange={(e) =>
                setFormData({ ...formData, additional_notes: e.target.value })
              }
            />
          </div>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Save Survey
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};

export default CompatibilitySurvey;
