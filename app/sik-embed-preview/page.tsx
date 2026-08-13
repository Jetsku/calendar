export default function SikEmbedPreview() {
  return (
    <main className="sik-preview-page">
      <header className="sik-preview-band">
        <h1>The guild organises lots of things!</h1>
        <p>Follow what the guild is up to</p>
      </header>

      <section className="sik-preview-content">
        <h2>Freshman groups and ISOs</h2>
        <p>SIK freshmen enjoy the guidance and care of their wonderful ISOs in their own freshman groups.</p>
        <p>
          ISOs are older students and guild members, who are there to support you throughout your freshman year.
          You will be divided into groups, and your ISOs will help you find your way around Otaniemi and get
          started with your studies.
        </p>
      </section>

      <section className="sik-preview-calendar" aria-label="Embedded orientation calendar preview">
        <div id="sik-orientation-calendar" />
        <script async src="/embed.js" />
      </section>
    </main>
  );
}
