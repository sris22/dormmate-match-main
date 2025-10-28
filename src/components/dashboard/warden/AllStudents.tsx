import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";

const AllStudents = () => {
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStudents();
  }, []);

  const loadStudents = async () => {
    const { data } = await supabase.from("profiles").select("*").order("full_name");
    setStudents(data || []);
    setLoading(false);
  };

  if (loading) return <Loader2 className="h-8 w-8 animate-spin" />;

  return (
    <div className="grid gap-4">
      {students.map((student) => (
        <Card key={student.id}>
          <CardHeader>
            <CardTitle>{student.full_name}</CardTitle>
          </CardHeader>
          <CardContent>
            <p>ID: {student.student_id} | {student.department}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default AllStudents;
