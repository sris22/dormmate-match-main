import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Home, Users } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface Allocation {
  hostel_block: string;
  room_number: string;
  allocated_at: string;
  allocation_year: number;
  semester: string;
}

const RoomAllocation = () => {
  const [allocation, setAllocation] = useState<Allocation | null>(null);
  const [loading, setLoading] = useState(true);
  const [changeReason, setChangeReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    loadAllocation();
  }, []);

  const loadAllocation = async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from("room_allocations")
        .select("*")
        .eq("student_id", user.id)
        .single();

      setAllocation(data);
    } catch (error: any) {
      // No allocation yet is fine
    } finally {
      setLoading(false);
    }
  };

  const submitChangeRequest = async () => {
    if (!changeReason.trim()) {
      toast({
        title: "Error",
        description: "Please provide a reason for the room change request.",
        variant: "destructive",
      });
      return;
    }

    setSubmitting(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { error } = await supabase
        .from("room_change_requests")
        .insert({
          student_id: user.id,
          reason: changeReason,
        });

      if (error) throw error;

      toast({
        title: "Request submitted!",
        description: "Your room change request has been sent to the warden for review.",
      });

      setChangeReason("");
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!allocation) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <Home className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
          <h3 className="text-xl font-semibold mb-2">No Room Allocated Yet</h3>
          <p className="text-muted-foreground">
            Your room will be allocated by the warden once roommate matching is complete.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Home className="h-5 w-5" />
            My Room Allocation
          </CardTitle>
          <CardDescription>Your assigned hostel room details</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Hostel Block</p>
              <p className="text-2xl font-bold">{allocation.hostel_block}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Room Number</p>
              <p className="text-2xl font-bold">{allocation.room_number}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Academic Year</p>
              <p className="text-lg font-semibold">{allocation.allocation_year}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Semester</p>
              <p className="text-lg font-semibold">{allocation.semester}</p>
            </div>
          </div>

          <div className="pt-4 border-t">
            <p className="text-sm text-muted-foreground mb-2">Allocated on</p>
            <p className="font-medium">
              {new Date(allocation.allocated_at).toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Request Room Change</CardTitle>
          <CardDescription>
            Submit a formal request to change your room assignment
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="reason">Reason for Change Request</Label>
            <Textarea
              id="reason"
              rows={4}
              placeholder="Please explain why you need to change your room..."
              value={changeReason}
              onChange={(e) => setChangeReason(e.target.value)}
            />
          </div>

          <Dialog>
            <DialogTrigger asChild>
              <Button className="w-full" disabled={!changeReason.trim()}>
                Submit Change Request
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Confirm Room Change Request</DialogTitle>
                <DialogDescription>
                  Are you sure you want to submit this room change request? It will be
                  reviewed by the warden.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <div className="p-4 bg-muted rounded-lg">
                  <p className="text-sm font-medium mb-2">Your reason:</p>
                  <p className="text-sm text-muted-foreground">{changeReason}</p>
                </div>
                <Button
                  onClick={submitChangeRequest}
                  disabled={submitting}
                  className="w-full"
                >
                  {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Confirm and Submit
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </CardContent>
      </Card>
    </div>
  );
};

export default RoomAllocation;
