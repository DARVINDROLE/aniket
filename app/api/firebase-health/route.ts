import { NextResponse } from 'next/server';

// Simple health check for Firebase configuration
export async function GET() {
  const hasPrivateKeyId = !!process.env.FIREBASE_PRIVATE_KEY_ID;
  const hasPrivateKey = !!process.env.FIREBASE_PRIVATE_KEY;
  const hasClientEmail = !!process.env.FIREBASE_CLIENT_EMAIL;
  const hasClientId = !!process.env.FIREBASE_CLIENT_ID;
  
  const isConfigured = hasPrivateKeyId && hasPrivateKey && hasClientEmail && hasClientId;
  
  return NextResponse.json({
    status: isConfigured ? 'healthy' : 'unhealthy',
    configured: {
      FIREBASE_PRIVATE_KEY_ID: hasPrivateKeyId,
      FIREBASE_PRIVATE_KEY: hasPrivateKey ? '***set***' : 'missing',
      FIREBASE_CLIENT_EMAIL: hasClientEmail,
      FIREBASE_CLIENT_ID: hasClientId,
      FIREBASE_PROJECT_ID: !!process.env.FIREBASE_PROJECT_ID,
      FIREBASE_CLIENT_X509_CERT_URL: !!process.env.FIREBASE_CLIENT_X509_CERT_URL
    }
  });
}
