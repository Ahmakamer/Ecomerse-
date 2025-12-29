import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function About() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>About Ahmuko</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <section>
          <h3 className="text-lg font-semibold mb-2">Our Platform</h3>
          <p>
            Ahmuko is Ethiopia's leading classified ads platform, revolutionizing how people buy and sell in the digital age. 
            Built specifically for the Ethiopian market, our platform connects buyers and sellers across various categories 
            including Electronics, Vehicles, Property, Fashion, Furniture, Jobs, Services, and Pets.
          </p>
        </section>

        <section>
          <h3 className="text-lg font-semibold mb-2">Our Mission</h3>
          <p>
            Our mission is to create a secure, efficient, and user-friendly marketplace that empowers Ethiopian businesses 
            and individuals to connect and trade with confidence. We strive to make buying and selling accessible to everyone 
            while maintaining the highest standards of security and user experience.
          </p>
        </section>

        <section>
          <h3 className="text-lg font-semibold mb-2">Key Features</h3>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <h4 className="font-medium mb-2">For Sellers</h4>
              <ul className="list-disc pl-6 space-y-2">
                <li>Easy listing creation with multiple image uploads</li>
                <li>Seller verification system for enhanced trust</li>
                <li>Premium listing options for better visibility</li>
                <li>Real-time messaging with potential buyers</li>
                <li>Detailed analytics and performance tracking</li>
                <li>Flexible pricing options with negotiation features</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium mb-2">For Buyers</h4>
              <ul className="list-disc pl-6 space-y-2">
                <li>Advanced search and filtering capabilities</li>
                <li>Category-based browsing</li>
                <li>Secure messaging system</li>
                <li>Listing bookmarking feature</li>
                <li>Verified seller badges for trust</li>
                <li>Mobile-optimized browsing experience</li>
              </ul>
            </div>
          </div>
        </section>

        <section>
          <h3 className="text-lg font-semibold mb-2">Premium Features</h3>
          <p>
            Our premium listing service offers enhanced visibility and priority placement in search results. 
            Premium listings are highlighted with distinct styling and badges, ensuring maximum exposure to potential buyers. 
            Sellers can upgrade their listings through our secure payment system, supporting both CBE Bank and Telebirr payment methods.
          </p>
        </section>

        <section>
          <h3 className="text-lg font-semibold mb-2">Seller Verification</h3>
          <p>
            To enhance trust and safety in our marketplace, we offer a comprehensive seller verification system. 
            Verified sellers undergo a thorough document verification process and receive a special badge on their listings, 
            helping buyers identify trustworthy sellers on our platform.
          </p>
        </section>
      </CardContent>
    </Card>
  );
}
