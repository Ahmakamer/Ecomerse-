import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function Contact() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Contact Us</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground mb-4">
          For any inquiries about Ahmuko classified ads platform, please contact us using the following information:
        </p>
        <div className="space-y-4">
          <div>
            <h3 className="font-semibold mb-2">Contact Information</h3>
            <div className="space-y-2">
              <p><strong>Email:</strong> info@ahmuko.com</p>
              <p><strong>Phone:</strong> +251916260470</p>
              <p><strong>Address:</strong> Bole, Addis Ababa, Ethiopia</p>
            </div>
          </div>
          
          <div>
            <h3 className="font-semibold mb-2">Business Hours</h3>
            <p>Our support team is available Monday through Friday, 9:00 AM to 6:00 PM (East Africa Time).</p>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Support</h3>
            <ul className="space-y-1">
              <li>• For general inquiries: info@ahmuko.com</li>
              <li>• For technical support: support@ahmuko.com</li>
              <li>• For privacy concerns: privacy@ahmuko.com</li>
            </ul>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
