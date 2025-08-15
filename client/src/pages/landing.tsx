import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Zap, ShoppingBag, Shield, Clock } from "lucide-react";
import { Link } from "wouter";

export default function Landing() {

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary to-slate-800 flex items-center justify-center p-4">
      <div className="w-full max-w-6xl">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <div className="mx-auto w-20 h-20 bg-secondary rounded-xl flex items-center justify-center mb-6">
            <Zap className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-5xl font-bold text-white mb-4">
            Digital Services Hub
          </h1>
          <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
            Your gateway to premium digital services. Access gaming accounts, streaming subscriptions, 
            software licenses, and educational platforms all in one place.
          </p>
          <Link href="/login">
            <Button 
              size="lg" 
              className="bg-secondary hover:bg-sky-600 text-white px-8 py-4 text-lg"
              data-testid="button-login"
            >
              Get Started
            </Button>
          </Link>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          <Card className="bg-white/10 backdrop-blur-sm border-white/20 text-white">
            <CardContent className="p-6 text-center">
              <ShoppingBag className="w-12 h-12 text-secondary mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Wide Selection</h3>
              <p className="text-gray-300 text-sm">
                Choose from hundreds of digital services across gaming, streaming, and software
              </p>
            </CardContent>
          </Card>

          <Card className="bg-white/10 backdrop-blur-sm border-white/20 text-white">
            <CardContent className="p-6 text-center">
              <Shield className="w-12 h-12 text-secondary mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Secure & Safe</h3>
              <p className="text-gray-300 text-sm">
                All transactions are protected with enterprise-grade security
              </p>
            </CardContent>
          </Card>

          <Card className="bg-white/10 backdrop-blur-sm border-white/20 text-white">
            <CardContent className="p-6 text-center">
              <Clock className="w-12 h-12 text-secondary mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Fast Delivery</h3>
              <p className="text-gray-300 text-sm">
                Most services are delivered instantly after purchase
              </p>
            </CardContent>
          </Card>

          <Card className="bg-white/10 backdrop-blur-sm border-white/20 text-white">
            <CardContent className="p-6 text-center">
              <Zap className="w-12 h-12 text-secondary mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">24/7 Support</h3>
              <p className="text-gray-300 text-sm">
                Our support team is always ready to help you
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Login Card */}
        <Card className="max-w-md mx-auto bg-white">
          <CardContent className="p-8">
            <div className="text-center mb-6">
              <div className="mx-auto w-16 h-16 bg-secondary rounded-xl flex items-center justify-center mb-4">
                <Zap className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-primary mb-2">Join Our Platform</h2>
              <p className="text-gray-600">Sign in or create an account to access digital services</p>
            </div>
            
            <div className="space-y-3">
              <Link href="/login">
                <Button 
                  className="w-full bg-primary hover:bg-slate-800 text-white py-3 text-lg"
                  data-testid="button-signin"
                >
                  Sign In
                </Button>
              </Link>
              
              <Link href="/register">
                <Button 
                  variant="outline" 
                  className="w-full border-primary text-primary hover:bg-primary hover:text-white py-3 text-lg"
                  data-testid="button-signup"
                >
                  Create Account
                </Button>
              </Link>
            </div>
            
            <p className="text-center text-sm text-gray-500 mt-4">
              Join thousands of users accessing premium digital services.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
