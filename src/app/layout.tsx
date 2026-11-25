import type { Metadata } from 'next';
import './style.css';
export const metadata: Metadata = { title: 'GrowthY — AI News Scout', description: 'On demand AI industry research for Slack.' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body>{children}</body></html>; }
