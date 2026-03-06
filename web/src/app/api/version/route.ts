import { NextResponse } from 'next/server';
import fs from 'node:fs';
import path from 'node:path';

export async function GET() {
  try {
    // Determine the root of the project to cleanly read the CLI package.json
    // When running in production / dist, this path adjusts, but typically we can use process.cwd()
    const packageJsonPath = path.join(process.cwd(), '../package.json');
    if (fs.existsSync(packageJsonPath)) {
      const content = fs.readFileSync(packageJsonPath, 'utf8');
      const data = JSON.parse(content);
      return new NextResponse(data.version, {
        status: 200,
        headers: {
          'Content-Type': 'text/plain',
          'Cache-Control': 'no-store, max-age=0',
        },
      });
    }

    // Fallback if the file relative path fails in the Vercel deployment edge
    return new NextResponse('0.1.0', {
      status: 200,
      headers: {
        'Content-Type': 'text/plain',
        'Cache-Control': 'no-store, max-age=0',
      },
    });
  } catch (error) {
    console.error('Failed to read version:', error);
    return new NextResponse('0.1.0', {
      status: 200,
      headers: {
        'Content-Type': 'text/plain',
      },
    });
  }
}
