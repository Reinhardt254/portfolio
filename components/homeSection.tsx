import Button from "./button";

const HomeSection = () => {
  return (
    <div className="h-full flex flex-col justify-center items-center">
      <div className="sm:flex-row flex-col sm:flex sm:justify-between bg-background md:px-0 px-2 justify-center items-center flex h-full pb-20 max-sm:pt-14 max-sm:px-0">
        <div className="flex flex-col justify-center items-center md:py-5 h-auto">
          <div className="md:pt-0 h-auto">
            <p className="text-muted-foreground font-semibold md:text-2xl md:pt-3 text-lg tracking-wide">
              <span className="text-blue-600 dark:text-blue-400">Hi,</span> my
              name is
            </p>
            <h1 className="text-foreground font-bold text-5xl md:text-6xl md:pt-5 pt-4 tracking-tight">
              Reinhardt{" "}
              <span className="text-blue-600 dark:text-blue-400">Lagat</span>
            </h1>
            <h2 className="font-bold md:text-5xl mt-1 text-foreground md:pt-4 pt-3 text-3xl tracking-tight">
              I{" "}
              <span className="text-blue-600 dark:text-blue-400">
                build things
              </span>{" "}
              for the{" "}
              <span className="text-blue-600 dark:text-blue-400">web</span>
            </h2>
            <p className="md:text-xl font-normal leading-relaxed text-muted-foreground md:pt-7 md:w-3/4 pt-5 text-base">
              I'm a full-stack engineer who likes taking a feature from database
              schema to user interface. I spend most of my time writing backend
              APIs and building frontend apps that stay easy to maintain months
              later. I enjoy picking up new tools when a problem calls for it
              and keeping the code straightforward.
            </p>

            <div className="pt-8">
              <Button link="/about" text="More about me" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomeSection;
