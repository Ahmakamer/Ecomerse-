import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function Terms() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Terms of Use</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <section>
          <h3 className="text-lg font-semibold mb-2">1. Acceptance of Terms</h3>
          <p>
            By accessing and using Ahmuko, you agree to be bound by these Terms of Use and all applicable laws and regulations. 
            If you do not agree with any of these terms, you are prohibited from using or accessing this platform.
          </p>
        </section>
        
        <section>
          <h3 className="text-lg font-semibold mb-2">2. User Responsibilities</h3>
          <p>Users must:</p>
          <ul className="list-disc pl-6 space-y-1">
            <li>Provide accurate and truthful information</li>
            <li>Maintain account security and confidentiality</li>
            <li>Comply with all Ethiopian laws and regulations</li>
            <li>Not post fraudulent or misleading listings</li>
            <li>Not create multiple accounts for deceptive purposes</li>
            <li>Not use the platform for illegal activities</li>
          </ul>
        </section>

        <section>
          <h3 className="text-lg font-semibold mb-2">3. Seller Verification</h3>
          <p>Our seller verification process includes:</p>
          <ul className="list-disc pl-6 space-y-1">
            <li>Submission of valid government-issued ID (National ID, Passport, or Driver's License)</li>
            <li>Document verification by our admin team</li>
            <li>Verification badge display upon approval</li>
            <li>Regular review of verified seller status</li>
            <li>Right to revoke verification status for terms violations</li>
          </ul>
        </section>

        <section>
          <h3 className="text-lg font-semibold mb-2">4. Premium Listings</h3>
          <p>Premium listing terms:</p>
          <ul className="list-disc pl-6 space-y-1">
            <li>Premium status requires payment verification</li>
            <li>Fixed fee of 150 ETB per premium listing</li>
            <li>Premium status is non-transferable</li>
            <li>Premium benefits include:
              <ul className="list-disc pl-6 mt-1">
                <li>Priority placement in search results</li>
                <li>Distinctive styling and badges</li>
                <li>Enhanced visibility across the platform</li>
              </ul>
            </li>
          </ul>
        </section>

        <section>
          <h3 className="text-lg font-semibold mb-2">5. Payment Terms</h3>
          <p>Payment options and terms:</p>
          <ul className="list-disc pl-6 space-y-1">
            <li>CBE Bank payments:
              <ul className="list-disc pl-6 mt-1">
                <li>Account Number: 1000262655192</li>
                <li>Account Holder: Ahmed seid Ahmed</li>
                <li>Payment proof required for verification</li>
              </ul>
            </li>
            <li>Telebirr payments:
              <ul className="list-disc pl-6 mt-1">
                <li>Phone Number: 0916260470</li>
                <li>Screenshot of payment confirmation required</li>
              </ul>
            </li>
            <li>All payments are subject to verification</li>
            <li>No refunds after premium status activation</li>
          </ul>
        </section>

        <section>
          <h3 className="text-lg font-semibold mb-2">6. Content Guidelines</h3>
          <p>All listings must:</p>
          <ul className="list-disc pl-6 space-y-1">
            <li>Be accurate and truthful</li>
            <li>Include clear, relevant images</li>
            <li>Not infringe on intellectual property rights</li>
            <li>Not promote illegal goods or services</li>
            <li>Comply with Ethiopian laws and regulations</li>
          </ul>
        </section>

        <section>
          <h3 className="text-lg font-semibold mb-2">7. Termination</h3>
          <p>
            Ahmuko reserves the right to terminate or suspend accounts that violate these terms, 
            with or without notice. Violations may result in immediate account termination and 
            possible legal action.
          </p>
        </section>
      </CardContent>
    </Card>
  );
}
