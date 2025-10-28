import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Check, X } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface Request {
  id: string;
  sender_id: string;
  receiver_id: string;
  status: string;
  message: string;
  created_at: string;
  sender_name?: string;
  sender_student_id?: string;
  receiver_name?: string;
  receiver_student_id?: string;
}

const RoommateRequests = () => {
  const [sentRequests, setSentRequests] = useState<Request[]>([]);
  const [receivedRequests, setReceivedRequests] = useState<Request[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    loadRequests();
  }, []);

  const loadRequests = async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: sent } = await supabase
        .from("roommate_requests")
        .select("*")
        .eq("sender_id", user.id)
        .order("created_at", { ascending: false });

      const { data: received } = await supabase
        .from("roommate_requests")
        .select("*")
        .eq("receiver_id", user.id)
        .order("created_at", { ascending: false });

      if (sent) {
        const sentWithProfiles = await Promise.all(
          sent.map(async (req) => {
            const { data: profile } = await supabase
              .from("profiles")
              .select("full_name, student_id")
              .eq("user_id", req.receiver_id)
              .single();

            return {
              ...req,
              receiver_name: profile?.full_name,
              receiver_student_id: profile?.student_id,
            };
          })
        );
        setSentRequests(sentWithProfiles);
      }

      if (received) {
        const receivedWithProfiles = await Promise.all(
          received.map(async (req) => {
            const { data: profile } = await supabase
              .from("profiles")
              .select("full_name, student_id")
              .eq("user_id", req.sender_id)
              .single();

            return {
              ...req,
              sender_name: profile?.full_name,
              sender_student_id: profile?.student_id,
            };
          })
        );
        setReceivedRequests(receivedWithProfiles);
      }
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

  const handleRequest = async (requestId: string, status: "accepted" | "rejected") => {
    try {
      const { error } = await supabase
        .from("roommate_requests")
        .update({
          status,
          responded_at: new Date().toISOString(),
        })
        .eq("id", requestId);

      if (error) throw error;

      toast({
        title: status === "accepted" ? "Request accepted!" : "Request rejected",
        description: `The roommate request has been ${status}.`,
      });

      loadRequests();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive"> = {
      pending: "secondary",
      accepted: "default",
      rejected: "destructive",
    };

    return (
      <Badge variant={variants[status] || "secondary"}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <Tabs defaultValue="received" className="w-full">
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="received">
          Received ({receivedRequests.filter(r => r.status === "pending").length})
        </TabsTrigger>
        <TabsTrigger value="sent">Sent ({sentRequests.length})</TabsTrigger>
      </TabsList>

      <TabsContent value="received" className="space-y-4 mt-6">
        {receivedRequests.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-muted-foreground">
              No roommate requests received yet
            </CardContent>
          </Card>
        ) : (
          receivedRequests.map((request) => (
            <Card key={request.id}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle>{request.sender_name}</CardTitle>
                    <CardDescription>
                      Student ID: {request.sender_student_id}
                    </CardDescription>
                  </div>
                  {getStatusBadge(request.status)}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {request.message && (
                  <p className="text-sm text-muted-foreground">{request.message}</p>
                )}
                
                {request.status === "pending" && (
                  <div className="flex gap-2">
                    <Button
                      onClick={() => handleRequest(request.id, "accepted")}
                      className="flex-1"
                    >
                      <Check className="h-4 w-4 mr-2" />
                      Accept
                    </Button>
                    <Button
                      onClick={() => handleRequest(request.id, "rejected")}
                      variant="outline"
                      className="flex-1"
                    >
                      <X className="h-4 w-4 mr-2" />
                      Decline
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </TabsContent>

      <TabsContent value="sent" className="space-y-4 mt-6">
        {sentRequests.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-muted-foreground">
              No roommate requests sent yet
            </CardContent>
          </Card>
        ) : (
          sentRequests.map((request) => (
            <Card key={request.id}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle>{request.receiver_name}</CardTitle>
                    <CardDescription>
                      Student ID: {request.receiver_student_id}
                    </CardDescription>
                  </div>
                  {getStatusBadge(request.status)}
                </div>
              </CardHeader>
              <CardContent>
                {request.message && (
                  <p className="text-sm text-muted-foreground">{request.message}</p>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </TabsContent>
    </Tabs>
  );
};

export default RoommateRequests;
