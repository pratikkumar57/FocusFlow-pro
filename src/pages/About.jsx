import Layout from "../components/Layout";

const developerSkills = [
  {
    name: "Python",
    icon: "🐍",
    color: "from-yellow-500/20 to-blue-500/10",
  },
  {
    name: "JavaScript",
    icon: "⚡",
    color: "from-yellow-500/20 to-orange-500/10",
  },
  {
    name: "React",
    icon: "⚛️",
    color: "from-cyan-500/20 to-blue-500/10",
  },
  {
    name: "Data Science",
    icon: "📊",
    color: "from-violet-500/20 to-purple-500/10",
  },
  {
    name: "Machine Learning",
    icon: "🧠",
    color: "from-pink-500/20 to-rose-500/10",
  },
  {
    name: "SQL & Databases",
    icon: "🗄️",
    color: "from-emerald-500/20 to-teal-500/10",
  },
];

const projectFeatures = [
  {
    name: "Task Management",
    icon: "✅",
    description:
      "Organize daily tasks, manage priorities and track deadlines.",
  },
  {
    name: "Pomodoro Timer",
    icon: "🍅",
    description:
      "Improve concentration through focused work sessions.",
  },
  {
    name: "Habit Tracker",
    icon: "🔥",
    description:
      "Build daily consistency and maintain productive habits.",
  },
  {
    name: "Skills Tracker",
    icon: "🎯",
    description:
      "Track learning progress with individual skill XP and levels.",
  },
  {
    name: "XP & Achievements",
    icon: "🏆",
    description:
      "Earn experience points and unlock productivity milestones.",
  },
  {
    name: "Analytics",
    icon: "📈",
    description:
      "Explore productivity statistics and visual progress charts.",
  },
  {
    name: "Local Storage",
    icon: "💾",
    description:
      "Preserve productivity data directly in the browser.",
  },
  {
    name: "Modern Interface",
    icon: "🎨",
    description:
      "Responsive React and Tailwind CSS user interface.",
  },
];

const socialLinks = [
  {
    name: "GitHub",
    icon: "💻",
    description: "Explore my projects",
    url: "https://github.com/pratikkumar57",
  },
  {
    name: "LinkedIn",
    icon: "🔗",
    description: "Connect professionally",
    url: "https://www.linkedin.com/in/pratik-kumar--?utm_source=share_via&utm_content=profile&utm_medium=member_android",
  },
  {
    name: "Email",
    icon: "📧",
    description: "Send me a message",
    url: "mailto:pratikkumar787096@gmail.com",
  },
];

export default function About() {
  return (
    <Layout>
      <div className="min-h-screen pb-12 text-white">

        {/* PAGE HEADER */}
        <div className="mb-8">
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-violet-500/10 border border-violet-500/30 text-violet-300 text-xs font-bold uppercase tracking-widest mb-4">
            ✨ Meet the Developer
          </span>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight">
            About{" "}
            <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-cyan-400 bg-clip-text text-transparent">
              Developer
            </span>
          </h1>

          <p className="text-slate-400 mt-4 text-base">
            Discover the developer, technology and vision
            behind FocusFlow Pro.
          </p>
        </div>

        {/* PROFILE HERO */}
        <section className="relative overflow-hidden rounded-3xl border border-violet-500/20 bg-gradient-to-br from-[#21163d] via-slate-900 to-slate-950 p-6 sm:p-10 shadow-2xl">

          <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-violet-500/10 blur-3xl pointer-events-none" />

          <div className="relative grid lg:grid-cols-3 gap-10 items-center">

            {/* PROFILE IMAGE */}
            <div className="flex flex-col items-center">
              <div className="relative">
                <div className="absolute -inset-3 rounded-full bg-gradient-to-r from-violet-500 via-fuchsia-500 to-cyan-400 blur-xl opacity-30" />

                <div className="relative p-1.5 rounded-full bg-gradient-to-r from-violet-500 via-fuchsia-500 to-cyan-400">
                  <img
                    src="/pratik.jpg"
                    alt="Pratik Kumar"
                    className="w-52 h-52 sm:w-64 sm:h-64 rounded-full object-cover border-4 border-slate-950"
                    onError={(event) => {
                      event.currentTarget.style.display = "none";
                    }}
                  />
                </div>
              </div>

              <span className="mt-7 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold">
                🚀 Building & Learning
              </span>
            </div>

            {/* INTRODUCTION */}
            <div className="lg:col-span-2">
              <p className="text-violet-300 text-sm font-bold uppercase tracking-widest">
                Hello, I'm
              </p>

              <h2 className="text-4xl sm:text-5xl font-black mt-3">
                Pratik{" "}
                <span className="text-violet-400">
                  Kumar
                </span>
              </h2>

              <p className="text-lg sm:text-xl text-cyan-400 font-bold mt-4">
                BCA Student | Data Science Learner |
                Software Developer
              </p>

              <div className="flex flex-wrap gap-3 mt-5">
                <span className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-slate-300 text-sm">
                  🎓 RIT Roorkee
                </span>

                <span className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-slate-300 text-sm">
                  📍 Roorkee, India
                </span>
              </div>

              <p className="text-slate-300 leading-8 mt-6">
                I'm Pratik Kumar, a BCA student at RIT Roorkee
                with a strong interest in Data Science,
                Artificial Intelligence, Machine Learning
                and Web Development.
              </p>

              <p className="text-slate-400 leading-8 mt-4">
                I enjoy transforming ideas into practical
                software applications. My goal is to build
                meaningful digital products that solve
                real-world problems while continuously
                improving my technical skills.
              </p>

              {/* ACTION BUTTONS */}
              <div className="flex flex-wrap gap-3 mt-7">
                <a
                  href="https://github.com/pratikkumar57"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 font-bold hover:brightness-110 transition-all"
                >
                  💻 View GitHub ↗
                </a>

                <a
                  href="https://www.linkedin.com/in/pratik-kumar--?utm_source=share_via&utm_content=profile&utm_medium=member_android"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-800 border border-slate-700 hover:bg-slate-700 font-bold transition-all"
                >
                  🔗 LinkedIn ↗
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* TECHNICAL SKILLS */}
        <section className="mt-8 rounded-3xl border border-slate-800 bg-slate-900/80 p-6 sm:p-8">
          <SectionHeading
            icon="🧠"
            title="Technical Skills"
            subtitle="Technologies and fields I'm learning and exploring."
          />

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-7">
            {developerSkills.map((skill) => (
              <div
                key={skill.name}
                className={`group flex items-center gap-4 rounded-2xl border border-slate-700/50 bg-gradient-to-br ${skill.color} p-5 hover:border-violet-500/40 hover:-translate-y-1 transition-all duration-300`}
              >
                <div className="w-12 h-12 rounded-xl bg-slate-900/70 flex items-center justify-center text-2xl">
                  {skill.icon}
                </div>

                <span className="font-bold">
                  {skill.name}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* ABOUT FOCUSFLOW */}
        <section className="mt-8 rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900 to-[#17142d] p-6 sm:p-8">
          <SectionHeading
            icon="🚀"
            title="About FocusFlow Pro"
            subtitle="A productivity platform built for students, learners and creators."
          />

          <div className="grid lg:grid-cols-2 gap-8 mt-7">
            <div>
              <h3 className="text-2xl font-black">
                Why I Built FocusFlow
              </h3>

              <p className="text-slate-400 leading-8 mt-4">
                FocusFlow began as a personal development
                project during the second year of my BCA
                journey. The idea was to create one
                platform where students could organize
                tasks, manage focus sessions, build
                habits and track learning progress.
              </p>

              <p className="text-slate-400 leading-8 mt-4">
                Instead of building a basic to-do list,
                I wanted to combine productivity tools
                with gamification through XP, levels
                and achievements.
              </p>
            </div>

            {/* VISION CARD */}
            <div className="rounded-2xl bg-violet-500/10 border border-violet-500/20 p-6">
              <div className="w-14 h-14 rounded-2xl bg-violet-500/20 flex items-center justify-center text-3xl mb-5">
                💡
              </div>

              <h3 className="text-xl font-black">
                Project Vision
              </h3>

              <p className="text-slate-300 leading-8 mt-4">
                Make productivity more engaging,
                measurable and rewarding by combining
                planning, focus, learning and personal
                growth into one unified experience.
              </p>

              <div className="flex items-center gap-2 mt-6 text-emerald-400 text-sm font-bold">
                ✅ Built with React & Tailwind CSS
              </div>
            </div>
          </div>
        </section>

        {/* PROJECT FEATURES */}
        <section className="mt-8">
          <SectionHeading
            icon="⚡"
            title="Project Features"
            subtitle="Explore the core modules powering FocusFlow Pro."
          />

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-7">
            {projectFeatures.map((feature) => (
              <div
                key={feature.name}
                className="group rounded-2xl border border-slate-800 bg-slate-900/80 p-5 hover:border-violet-500/40 hover:-translate-y-1 transition-all duration-300"
              >
                <div className="w-12 h-12 rounded-xl bg-violet-500/10 flex items-center justify-center text-2xl mb-5">
                  {feature.icon}
                </div>

                <h3 className="font-black">
                  {feature.name}
                </h3>

                <p className="text-slate-400 text-sm mt-3 leading-6">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* CONTACT */}
        <section className="mt-8 rounded-3xl border border-slate-800 bg-slate-900/80 p-6 sm:p-8">
          <SectionHeading
            icon="📬"
            title="Connect With Me"
            subtitle="Explore my projects or reach out for collaboration."
          />

          <div className="grid sm:grid-cols-3 gap-4 mt-7">
            {socialLinks.map((link) => (
              <a
                key={link.name}
                href={link.url}
                target={
                  link.name === "Email"
                    ? undefined
                    : "_blank"
                }
                rel={
                  link.name === "Email"
                    ? undefined
                    : "noopener noreferrer"
                }
                className="group flex items-center justify-between gap-3 rounded-2xl border border-slate-700 bg-slate-800/60 p-5 hover:border-violet-500/40 hover:bg-violet-500/10 transition-all"
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">
                    {link.icon}
                  </span>

                  <div>
                    <p className="font-bold">
                      {link.name}
                    </p>

                    <p className="text-xs text-slate-400 mt-1">
                      {link.description}
                    </p>
                  </div>
                </div>

                <span className="text-slate-500 group-hover:text-white">
                  ↗
                </span>
              </a>
            ))}
          </div>

          <div className="mt-6 rounded-2xl bg-violet-500/5 border border-violet-500/20 p-5">
            <p className="text-slate-400 text-sm">
              📧 Email:{" "}
              <a
                href="mailto:pratikkumar787096@gmail.com"
                className="text-violet-400 hover:underline break-all"
              >
                pratikkumar787096@gmail.com
              </a>
            </p>
          </div>
        </section>

        {/* FOOTER */}
        <footer className="mt-10 text-center">
          <div className="flex items-center justify-center gap-2 text-slate-400 text-sm">
            Made with
            <span className="text-rose-400">❤️</span>
            by Pratik Kumar
          </div>

          <p className="text-slate-500 text-xs mt-3">
            FocusFlow Pro • Focus. Learn. Grow. Achieve.
          </p>
        </footer>
      </div>
    </Layout>
  );
}

function SectionHeading({ icon, title, subtitle }) {
  return (
    <div className="flex items-start gap-3">
      <div className="w-12 h-12 shrink-0 rounded-2xl bg-violet-500/10 flex items-center justify-center text-2xl">
        {icon}
      </div>

      <div>
        <h2 className="text-2xl sm:text-3xl font-black">
          {title}
        </h2>

        <p className="text-slate-400 text-sm mt-2">
          {subtitle}
        </p>
      </div>
    </div>
  );
}