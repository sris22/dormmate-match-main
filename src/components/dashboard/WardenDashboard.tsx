import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import AllStudents from "./warden/AllStudents";
import ManageAllocations from "./warden/ManageAllocations";
import ChangeRequests from "./warden/ChangeRequests";
import Analytics from "./warden/Analytics";

const WardenDashboard = () => {
  return (
    <div className="container mx-auto p-8">
      <h2 className="text-3xl font-bold mb-6">Warden Dashboard</h2>
      
      <Tabs defaultValue="students" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="students">Students</TabsTrigger>
          <TabsTrigger value="allocations">Allocations</TabsTrigger>
          <TabsTrigger value="requests">Change Requests</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="students" className="mt-6">
          <AllStudents />
        </TabsContent>

        <TabsContent value="allocations" className="mt-6">
          <ManageAllocations />
        </TabsContent>

        <TabsContent value="requests" className="mt-6">
          <ChangeRequests />
        </TabsContent>

        <TabsContent value="analytics" className="mt-6">
          <Analytics />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default WardenDashboard;
