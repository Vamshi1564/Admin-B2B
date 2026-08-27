import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import AdminLayout from "../components/admin/AdminLayout";
import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { API_URL } from "@/config/api";

export default function UserDetails() {
  const { id } = useParams();
  const [user, setUser] = useState<any>(null);
  const [generatedPassword, setGeneratedPassword] = useState("");
  const [showEmailPrompt, setShowEmailPrompt] = useState(false);
  const [approvalEmail, setApprovalEmail] = useState("");
  const [approvalError, setApprovalError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const loadUser = async () => {
      const res = await fetch(`${API_URL}/api/admin/user/${id}`);
      const data = await res.json();
      setUser(data);
      setGeneratedPassword(data.admin_password || "");
    };

    loadUser();
  }, [id]);

  const completeApproval = async (email?: string) => {
    setApprovalError("");

    const res = await fetch(`${API_URL}/api/admin/approve/${id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(email ? { email } : {}),
    });

    const data = await res.json();

    if (!res.ok) {
      setApprovalError(data.message || "Unable to approve user");
      return;
    }

    setGeneratedPassword(data.password);
    setShowEmailPrompt(false);
    setUser((prev: any) => ({
      ...prev,
      status: "approved",
      admin_password: data.password,
      email: prev.email || email,
    }));
  };

  // Approving now also generates the password and sends the credentials.
  const approveUser = async () => {
    const currentEmail = user.email
      ?.split(",")
      .map((email: string) => email.trim())
      .find(Boolean);

    if (!currentEmail) {
      setShowEmailPrompt(true);
      return;
    }

    await completeApproval();
  };

  // ✅ GENERATE PASSWORD (SEPARATE ACTION)
  const generatePassword = async () => {
    await approveUser();
  };

  // ❌ REJECT USER
  const rejectUser = async () => {
    await fetch(`${API_URL}/api/admin/update-status/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "rejected" }),
    });

    setUser((prev: any) => ({
      ...prev,
      status: "rejected",
    }));
  };

  if (!user) return null;

  return (
    <AdminLayout>
      {/* BACK BUTTON */}
      <div className="max-w-4xl mx-auto mb-4">
        <Button variant="outline" onClick={() => navigate(-1)}>
          ← Back
        </Button>
      </div>

      <Card className="p-6 max-w-4xl mx-auto space-y-6">

        {/* HEADER */}
        <div className="border-b pb-6 mb-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">

            <div>
              <p className="text-xs text-muted-foreground uppercase">Company</p>
              <h1 className="text-3xl font-semibold tracking-tight">
                {user.company_name || user.contact_person}
              </h1>
              <p className="mt-2 text-xs text-muted-foreground">
                Created on {new Date(user.created_at).toLocaleDateString()}
              </p>
            </div>

            <div className="flex gap-4">

              <div className="px-4 py-3 rounded-lg border bg-muted/40 min-w-[130px] text-center">
                <p className="text-xs text-muted-foreground uppercase">Role</p>
                <p className="font-semibold capitalize">{user.role}</p>
              </div>

              {user.role === "agent" && (
                <>
                  <Info label="Agent Type" value={user.agent_type || "-"} />
                  <div className="border rounded-lg p-3 bg-indigo-50 border-indigo-200">
                    <p className="text-xs text-indigo-600 mb-1 uppercase">
                      Agent Code
                    </p>
                    <p className="font-mono text-lg font-semibold text-indigo-900">
                      {user.agent_code || "-"}
                    </p>
                  </div>
                </>
              )}

              <div className="px-4 py-3 rounded-lg border bg-muted/40 min-w-[130px] text-center">
                <p className="text-xs text-muted-foreground uppercase">Status</p>
                <Badge
                  variant={
                    user.status === "approved"
                      ? "default"
                      : user.status === "rejected"
                      ? "destructive"
                      : "secondary"
                  }
                >
                  {user.status}
                </Badge>
              </div>

            </div>
          </div>
        </div>

        {/* DETAILS */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">

          <Info
  label={
    user.role === "agent"
      ? "Travel Agency Name"
      : "Property Name"
  }
  value={user.company_name || "-"}
/>

<Info
  label={
    user.role === "agent"
      ? "Individual Name"
      : "Contact Person"
  }
  value={user.contact_person || "-"}
/>

          <Info
            label="Emails"
            value={
              user.email
                ? user.email.split(",").map((e: string, i: number) => (
                    <div key={i}>{e}</div>
                  ))
                : "-"
            }
          />

        <Info
  label="Mobile Numbers"
  value={
    user.mobile
      ? user.mobile.split(",").map((mobile: string, i: number) => {
          const countryCode =
            user.country_code?.split(",")[i] || "";

          return (
            <div key={i}>
              {countryCode} {mobile}
            </div>
          );
        })
      : "-"
  }
/>



         {user.role === "agent" && (
  <>
    <Info label="Agent Type" value={user.agent_type || "-"} />
    <Info label="Agent Code" value={user.agent_code || "-"} />
  </>
)}

{user.role === "supplier" && (
  <>
    <Info
      label="Supplier Type"
      value={user.supplier_type || "-"}
    />
  </>
)}

          <Info label="Area" value={user.area || "-"} />
          <Info label="Landmark" value={user.landmark || "-"} />
          <Info label="City" value={user.city || "-"} />
          <Info label="State" value={user.state || "-"} />
          <Info label="Pincode" value={user.pincode || "-"} />
          <Info label="Country" value={user.country || "-"} />

          <Info
            label="GST Applicable"
            value={user.gst_applicable === "yes" ? "Yes" : "No"}
          />

          <Info label="GST Number" value={user.gst_number || "-"} />
          <Info label="Registration Type" value={user.registration_type || "-"} />

        </div>

        {/* PASSWORD */}
        {generatedPassword && (
          <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-lg">
            <p className="text-xs uppercase text-emerald-700 mb-1">
              System Generated Login Credential
            </p>
            <p className="font-mono text-lg font-semibold text-emerald-900">
              Password: {generatedPassword}
            </p>
          </div>
        )}

        {/* ACTIONS */}
        <div className="flex gap-3 pt-4">

          {/* APPROVE */}
          {user.status !== "approved" && (
            <Button onClick={approveUser}>
              Approve User
            </Button>
          )}

          {/* GENERATE PASSWORD */}
          {user.status === "approved" && !generatedPassword && (
            <Button onClick={generatePassword}>
              Generate Password
            </Button>
          )}

          {/* REJECT */}
          <Button variant="destructive" onClick={rejectUser}>
            Reject User
          </Button>

        </div>

        {showEmailPrompt && (
          <div className="rounded-lg border border-amber-300 bg-amber-50 p-4 space-y-3">
            <p className="text-sm font-medium text-amber-900">
              An email address is required to approve this user and send their login credentials.
            </p>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="email"
                value={approvalEmail}
                onChange={(event) => setApprovalEmail(event.target.value)}
                placeholder="Enter email address"
                className="h-10 flex-1 rounded-md border border-amber-300 bg-white px-3 text-sm"
              />
              <Button
                type="button"
                onClick={() => completeApproval(approvalEmail.trim())}
              >
                Save Email & Approve
              </Button>
            </div>
            {approvalError && (
              <p className="text-sm text-red-600">{approvalError}</p>
            )}
          </div>
        )}

      </Card>
    </AdminLayout>
  );
}

/* Reusable Info Component */
function Info({ label, value }: { label: string; value: any }) {
  return (
    <div className="border rounded-lg p-3 bg-muted/30">
      <p className="text-xs text-muted-foreground mb-1">{label}</p>
      <p className="font-medium">{value || "-"}</p>
    </div>
  );
}
