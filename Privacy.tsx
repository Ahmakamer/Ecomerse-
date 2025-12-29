import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function Privacy() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Privacy Policy</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <section>
          <h3 className="text-lg font-semibold mb-2">Information We Collect</h3>
          <p>We collect the following types of information:</p>
          <ul className="list-disc pl-6 space-y-1">
            <li>Account Information:
              <ul className="list-disc pl-6 mt-1">
                <li>Name and username</li>
                <li>Email address</li>
                <li>Phone number</li>
                <li>Password (encrypted)</li>
              </ul>
            </li>
            <li>Listing Information:
              <ul className="list-disc pl-6 mt-1">
                <li>Product details and descriptions</li>
                <li>Images and media files</li>
                <li>Pricing information</li>
                <li>Location data</li>
              </ul>
            </li>
            <li>Verification Documents:
              <ul className="list-disc pl-6 mt-1">
                <li>Government-issued ID images</li>
                <li>Payment verification proofs</li>
                <li>Other submitted verification documents</li>
              </ul>
            </li>
          </ul>
        </section>

        <section>
          <h3 className="text-lg font-semibold mb-2">Data Usage and Processing</h3>
          <p>We use your information to:</p>
          <ul className="list-disc pl-6 space-y-1">
            <li>Provide and improve our services</li>
            <li>Process and verify payments</li>
            <li>Verify seller identities</li>
            <li>Monitor platform security</li>
            <li>Generate analytics and reports</li>
            <li>Communicate important updates</li>
          </ul>
        </section>

        <section>
          <h3 className="text-lg font-semibold mb-2">Payment Proof Handling</h3>
          <p>For payment verification:</p>
          <ul className="list-disc pl-6 space-y-1">
            <li>Payment proofs are stored securely</li>
            <li>Access is limited to authorized administrators</li>
            <li>Images are encrypted during transmission</li>
            <li>Proofs are retained for legal compliance</li>
            <li>Rejected payment proofs are deleted after 30 days</li>
          </ul>
        </section>

        <section>
          <h3 className="text-lg font-semibold mb-2">Data Retention</h3>
          <p>Our retention policies:</p>
          <ul className="list-disc pl-6 space-y-1">
            <li>Account information: Retained while account is active</li>
            <li>Listing data: Kept for 3 years after deletion</li>
            <li>Verification documents: Stored for 2 years after verification</li>
            <li>Payment records: Maintained for 7 years per regulations</li>
            <li>Message history: Kept for 1 year after conversation ends</li>
            <li>Analytics data: Retained for 2 years</li>
          </ul>
        </section>

        <section>
          <h3 className="text-lg font-semibold mb-2">Data Security</h3>
          <p>
            We implement industry-standard security measures to protect your personal information. 
            This includes encryption, secure servers, and regular security audits. However, no 
            method of transmission over the Internet is 100% secure.
          </p>
        </section>

        <section>
          <h3 className="text-lg font-semibold mb-2">Contact Information</h3>
          <p>For privacy-related concerns:</p>
          <ul className="list-disc pl-6 space-y-1">
            <li>Privacy Officer: privacy@ahmuko.com</li>
            <li>Data Protection: dpo@ahmuko.com</li>
            <li>General Inquiries: info@ahmuko.com</li>
            <li>Phone: +251916260470</li>
            <li>Address: Bole, Addis Ababa, Ethiopia</li>
          </ul>
        </section>
      </CardContent>
    </Card>
  );
}
