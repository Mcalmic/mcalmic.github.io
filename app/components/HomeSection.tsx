export function HomeSection() {
  return (
    <section id="home" className="scroll-section min-h-screen bg-background flex flex-col items-center justify-center p-8">
      <div className="w-full max-w-screen-md mx-auto px-8 xl:max-w-screen-lg">
        <header className="mb-8">
          <h1 className="text-4xl sm:text-5xl font-bold text-foreground">
            Hi, I&apos;m <span className="text-accent-strong">Michael</span>
          </h1>
          <p className="mt-4 text-xl sm:text-3xl text-foreground">
            Software engineer who builds games and websites
          </p>
        </header>
        <div className="justify-center">
          <h2 className="text-3xl font-semibold text-foreground mb-4">About Me</h2>
          <p className="text-xl sm:text-2xl text-foreground">
            I&apos;m a Linguistics and Computer Science student at UCLA. I love every aspect of game development, especially focusing
            on game design and programming. I also co-created spotcheck.lol, a daily puzzle site for Teamfight Tactics players with 10,000+ 
            lifetime users. Outside of making games, I&apos;m also a highly competitive Pok&eacute;mon Card Game and TFT player.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href="#projects"
              className="bg-accent hover:bg-accent-strong text-foreground hover:text-white font-bold py-3 px-6 rounded-lg transition"
            >
              See my projects ↓
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
