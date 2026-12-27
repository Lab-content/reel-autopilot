export const metadata = { title: "reel-autopilot: privacy" };

/** Public page, without login: Google asks for this link before the Drive app can go to production. */
export default function Privacy() {
  return (
    <main className="shell" lang="en" style={{ maxWidth: 640 }}><div className="card">
      <h1>reel-autopilot: privacy</h1>
      <p>reel-autopilot is a personal tool. Its owner is its only user, and it is not offered to anyone else.</p>
      <p><strong>What it reads and writes:</strong> files in the owner&apos;s own Google Drive (reel exports, voices, videos and the tool&apos;s state files).</p>
      <p><strong>Why:</strong> to prepare and publish the owner&apos;s own videos.</p>
      <p><strong>Where the data goes:</strong> files are processed by the services the owner connected to the tool (GitHub Actions, Vercel, Notion, Claude). Finished videos are published on the owner&apos;s Instagram account and Facebook Page.</p>
      <p><strong>What it never does:</strong> sell data, show ads, or use Google data to train AI models.</p>
      <p><strong>Stop access:</strong> remove the app in <a href="https://myaccount.google.com/connections">your Google account</a>. Files can be deleted in Google Drive.</p>
      <p><strong>Questions:</strong> open an issue on <a href="https://github.com/Lab-content/reel-autopilot/issues">GitHub</a>.</p>
      <p className="muted">Last updated: 27 December 2026</p>
    </div></main>
  );
}
