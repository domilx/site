const projects = [
  {
    title: "Kaskaraa Instruments",
    text: "I co-founded Kaskaraa. We’re building a machine that cuts tissue into thin sections and places them on glass slides. I lead software and electronics, including the motor controls and camera system.",
    links: [["Kaskaraa", "https://kaskaraa.com"]],
  },
  {
    title: "OverCue",
    text: "I made the EQ knobs on a DJM mixer control individual parts of a song. You can fade out the vocals and leave the drums alone. I wrote most of the CDJ firmware and desktop app.",
    links: [
      ["OverCue", "https://overcue.gg"],
      ["Stem format", "https://github.com/OverCue-gg/overcue-stems-format"],
    ],
  },
  {
    title: "FIRST Robotics",
    text: "I led ten programmers on teams 3990 and 9406. My code tracked our robot’s position using wheel encoders, a gyro and cameras that read markers around the field.",
    links: [
      ["Match footage", "https://www.thebluealliance.com/match/2025gal_sf5m1"],
      ["TechScout", "https://github.com/domilx/TechScout"],
      ["TechInsights", "https://github.com/domilx/TechInsights"],
    ],
  },
  {
    title: "Boot to donut",
    text: "I wrote a tiny kernel that boots straight into a spinning 3D donut. It runs on ARM64 and x86-64, where my own bootloader reads it off a FAT disk. There’s no GPU, so I wrote the triangle drawing too.",
    links: [["Source", "https://github.com/domilx/boot-to-donut"]],
  },
  {
    title: "6502 computer",
    text: "I wired up a computer around a 6502, wrote a program in assembly and burned it onto a ROM.",
    links: [],
  },
];

export default function Work() {
  return (
    <section id="work" className="section" aria-labelledby="work-heading">
      <h2 id="work-heading">Selected work</h2>
      <div>
        {projects.map(({ title, text, links }) => (
          <article key={title}>
            <h3>{title}</h3>
            <div>
              <p>{text}</p>
              {links.length > 0 && (
                <div className="links">
                  {links.map(([label, href]) => (
                    <a key={href} href={href}>
                      {label} <span aria-hidden="true">↗</span>
                    </a>
                  ))}
                </div>
              )}
            </div>
          </article>
        ))}
        <a
          className="more-work"
          href="https://github.com/domilx?tab=repositories"
        >
          See more projects on GitHub <span aria-hidden="true">↗</span>
        </a>
      </div>
    </section>
  );
}
