"use client";
import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBars, faXmark } from "@fortawesome/free-solid-svg-icons";
import { useRouter } from "next/navigation";
import { demoLoginAction } from "@/app/actions/auth";

export default function HomePage() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const router = useRouter();

  return (
    <div className="min-h-screen bg-background">
      <header className="px-6 tablet:px-12">
        <div className="flex h-20 max-w-296 items-center justify-between desktop:mx-auto">
          <span className="text-subheadline text-primary">event planner</span>

          <div className="relative flex items-center gap-4">
            <button
              type="button"
              className="tablet:hidden"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              <FontAwesomeIcon
                icon={isMenuOpen ? faXmark : faBars}
                size="lg"
                className="text-on-surface-variant"
              />
            </button>
            <nav
              className={`${isMenuOpen ? "fixed top-20 right-0 left-0 z-10 flex w-full flex-col items-stretch gap-4 bg-surface p-6 shadow-dialog" : "hidden"} tablet:static tablet:z-auto tablet:mt-0 tablet:flex tablet:w-auto tablet:flex-row tablet:items-center tablet:gap-2 tablet:bg-transparent tablet:p-0 tablet:shadow-none`}
            >
              <a
                className="text-label text-on-surface decoration-on-surface-variant underline-offset-4 hover:text-on-surface-variant hover:underline"
                href="#features"
                onClick={() => setIsMenuOpen(false)}
              >
                Features
              </a>
              <a
                className="text-label text-on-surface decoration-on-surface-variant underline-offset-4 hover:text-on-surface-variant hover:underline"
                href="#how-it-works"
                onClick={() => setIsMenuOpen(false)}
              >
                How it works
              </a>
              <a
                className="text-label text-on-surface decoration-on-surface-variant underline-offset-4 hover:text-on-surface-variant hover:underline"
                href="#team"
                onClick={() => setIsMenuOpen(false)}
              >
                Team
              </a>
              <button
                className="rounded-small bg-primary p-3 text-label text-on-primary transition-colors duration-200 hover:bg-primary/90 active:bg-primary/80"
                onClick={() => router.push("/signup")}
              >
                Sign up
              </button>
            </nav>
          </div>
        </div>
      </header>
      <main>
        <div className="px-6 pt-6 pb-16 tablet:px-12 tablet:pt-12 tablet:pb-16">
          <div className="flex max-w-296 flex-col gap-10 rounded-xlarge bg-secondary p-6 tablet:p-10 desktop:mx-auto desktop:flex-row">
            <section className="flex flex-col gap-6 desktop:w-0 desktop:grow desktop:self-center">
              <p className="text-caption text-on-secondary">
                YOUR EVENT, FROM FIRST IDEA TO FINAL RESULTS
              </p>
              <h1 className="text-title text-on-secondary">
                Plan it, promote it, run&nbsp;the door,&nbsp;and&nbsp;learn from it.
              </h1>
              <p className="text-body text-on-secondary">
                One place to manage your event, from the first idea to the final results.
              </p>
              <div className="flex flex-col gap-3 tablet:flex-row">
                <div className="flex flex-col gap-3 tablet:flex-row">
                  <form action={demoLoginAction}>
                    <button
                      type="submit"
                      className="cursor-pointer rounded-small bg-primary p-3 text-label text-on-primary transition-colors duration-200 hover:bg-primary/90 active:bg-primary/80"
                    >
                      Try with a demo account
                    </button>
                  </form>
                  <button
                    className="rounded-small border border-outline-variant bg-surface p-3 text-label text-primary transition-colors duration-200 hover:bg-surface-variant active:bg-surface-variant/80"
                    onClick={() => router.push("/login")}
                  >
                    Log in
                  </button>
                </div>
              </div>
              <p className="text-caption text-on-secondary">
                Sample events and attendees, ready to explore with a demo account.
              </p>
            </section>
            <section className="flex flex-col gap-4 desktop:w-0 desktop:grow">
              <span className="text-label text-on-secondary">Sample data · Design & coffee</span>
              <span className="text-headline text-on-surface">Event results</span>
              <div className="flex gap-4">
                <div className="p flex flex-1 flex-col gap-3 rounded-medium bg-surface p-4">
                  <span className="text-label text-on-surface">Registered</span>
                  <span className="text-display text-on-surface">150</span>
                </div>
                <div className="p flex flex-1 flex-col gap-3 rounded-medium bg-surface p-4">
                  <span className="text-label text-on-surface">Checked in</span>
                  <span className="text-display text-on-surface">128</span>
                </div>
                <div className="p hidden flex-1 flex-col gap-3 rounded-medium bg-surface p-4 tablet:flex">
                  <span className="text-label text-on-surface">No-shows</span>
                  <span className="text-display text-on-surface">22</span>
                </div>
              </div>
              <div className="flex flex-col gap-4 rounded-medium bg-surface p-4">
                <span className="text-subheadline text-on-surface">Attendance</span>
                <p className="text-caption text-on-surface-variant">
                  150 registered · Cancelled registrations excluded
                </p>
                <div className="flex flex-col gap-4">
                  <span className="text-label text-on-surface">✓ Checked in · 128 (85%)</span>
                  <span className="relative h-4 rounded-small bg-surface-variant after:absolute after:block after:h-4 after:w-[85%] after:rounded-small after:bg-primary"></span>
                </div>
                <div className="flex flex-col gap-4">
                  <span className="text-label text-on-surface">○ No-shows · 22 (15%)</span>
                  <span className="h-4 rounded-small bg-surface-variant after:block after:h-4 after:w-[15%] after:rounded-small after:bg-outline"></span>
                </div>
              </div>
              <div className="bg flex flex-col gap-4 rounded-medium bg-surface p-3">
                <span className="text-subheadline text-on-surface">AI summary & insights</span>
                <p className="text-body text-on-surface-variant">
                  128 of 150 people checked in (85%).
                </p>
                <p className="text-body text-on-surface-variant">
                  Next time: send a reminder before the event.
                </p>
              </div>
            </section>
          </div>
        </div>
        <div className="bg-surface-variant p-6 tablet:px-12">
          <p className="max-w-296 text-subheadline text-on-surface desktop:mx-auto">
            Less spreadsheet juggling, sign-in sheets, guesswork and repetitive promotion.
          </p>
        </div>

        <section className="p-6 tablet:px-12">
          <div className="flex max-w-296 flex-col gap-6 desktop:mx-auto">
            <h2 className="text-title text-on-surface" id="how-it-works">
              How it works
            </h2>
            <div className="flex flex-col gap-6 tablet:flex-row">
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M5 5H19C20.1046 5 21 5.89543 21 7V19C21 20.1046 20.1046 21 19 21H5C3.89543 21 3 20.1046 3 19V7C3 5.89543 3.89543 5 5 5Z"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      stroke="#145C46"
                    />
                    <path
                      d="M16 3V7M8 3V7M3 11H21M9 16H15M12 13V19"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      stroke="#145C46"
                    />
                  </svg>
                  <span className="text-label text-on-surface-variant">01</span>
                </div>
                <p className="text-subheadline text-on-surface">Create your event</p>
                <p className="text-body text-on-surface-variant">
                  Add the details for your webinar, workshop, meetup or conference.
                </p>
              </div>
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M12 8C12 9.65685 10.6569 11 9 11C7.34315 11 6 9.65685 6 8C6 6.34315 7.34315 5 9 5C10.6569 5 12 6.34315 12 8Z"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      stroke="#145C46"
                    />
                    <path
                      d="M3 21V18C3 16.4087 3.63214 14.8826 4.75736 13.7574C5.88258 12.6321 7.4087 12 9 12C10.5913 12 12.1174 12.6321 13.2426 13.7574C14.3679 14.8826 15 16.4087 15 18V21M17 5C17.7956 5 18.5587 5.31607 19.1213 5.87868C19.6839 6.44129 20 7.20435 20 8C20 8.79565 19.6839 9.55871 19.1213 10.1213C18.5587 10.6839 17.7956 11 17 11M17 15C18.1464 15.2338 19.1745 15.8621 19.9054 16.7757C20.6362 17.6893 21.0236 18.8303 21 20"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      stroke="#145C46"
                    />
                  </svg>

                  <span className="text-label text-on-surface-variant">02</span>
                </div>
                <p className="text-subheadline text-on-surface">Manage attendees</p>
                <p className="text-body text-on-surface-variant">
                  Keep registrations in one list and find anyone in an instant.
                </p>
              </div>
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M6 3H18C19.6569 3 21 4.34315 21 6V18C21 19.6569 19.6569 21 18 21H6C4.34315 21 3 19.6569 3 18V6C3 4.34315 4.34315 3 6 3Z"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      stroke="#145C46"
                    />
                    <path
                      d="M7 12L10 15L17 8"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      stroke="#145C46"
                    />
                  </svg>

                  <span className="text-label text-on-surface-variant">03</span>
                </div>
                <p className="text-subheadline text-on-surface">Check people in</p>
                <p className="text-body text-on-surface-variant">
                  Find a name and tap once, with a live counter as people arrive.
                </p>
              </div>
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M4 3V21H21M8 16V12M13 16V8M18 16V5"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      stroke="#145C46"
                    />
                  </svg>

                  <span className="text-label text-on-surface-variant">04</span>
                </div>
                <p className="text-subheadline text-on-surface">See your results</p>
                <p className="text-body text-on-surface-variant">
                  See attendance and get an AI-written summary after the event.
                </p>
              </div>
            </div>
          </div>
        </section>
        <section className="p-6 tablet:p-12">
          <div className="grid max-w-296 gap-6 tablet:grid-cols-2 desktop:mx-auto">
            <h2 className="col-span-2 text-title text-on-surface" id="features">
              Everything your event needs
            </h2>
            <p className="col-span-2 text-body text-on-surface-variant">
              From planning and promotion to the door and the debrief.
            </p>
            <div className="flex flex-col gap-3 rounded-medium border border-outline-variant bg-surface p-6">
              <p className="text-subheadline text-on-surface">Event and attendee management</p>
              <p className="text-body text-on-surface-variant">
                Create events, keep one attendee list, search it instantly, and cancel or reinstate
                registrations.
              </p>
            </div>
            <div className="flex flex-col gap-3 rounded-medium border border-outline-variant bg-surface p-6">
              <p className="text-subheadline text-on-surface">AI promo copy</p>
              <p className="text-body text-on-surface-variant">
                Describe what you want. Get an email subject, email body and social caption drafted
                from your event details.
              </p>
            </div>
            <div className="flex flex-col gap-3 rounded-medium border border-outline-variant bg-surface p-6">
              <p className="text-subheadline text-on-surface">Fast check-in</p>
              <p className="text-body text-on-surface-variant">
                Find someone and tap once. No one is counted twice; undo mistakes and watch the live
                counter.
              </p>
            </div>
            <div className="flex flex-col gap-3 rounded-medium border border-outline-variant bg-surface p-6">
              <p className="text-subheadline text-on-surface">Results after the event</p>
              <p className="text-body text-on-surface-variant">
                See attendance numbers, a chart and an AI-written summary with recommendations for
                next time.
              </p>
            </div>
          </div>
        </section>
        <section className="bg-surface-variant p-6 tablet:p-12">
          <div className="flex max-w-296 flex-col gap-6 desktop:mx-auto">
            <h2 className="text-headline text-on-surface">Real numbers. Clear explanations.</h2>
            <div className="flex flex-col gap-2">
              <p className="text-subheadline text-on-surface">Grounded in your data</p>
              <p className="text-body text-on-surface-variant">
                Attendance numbers are calculated from your real registrations and check-ins.
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <p className="text-subheadline text-on-surface">AI explains; it does not count</p>
              <p className="text-body text-on-surface-variant">
                AI explains your results. It does not do the math.
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <p className="text-subheadline text-on-surface">Explore before adding your own</p>
              <p className="text-body text-on-surface-variant">
                Start with sample events and attendees, then add your own.
              </p>
            </div>
          </div>
        </section>
        <section className="p-6 tablet:p-12">
          <div className="flex max-w-296 flex-col gap-6 rounded-xlarge bg-secondary p-8 desktop:mx-auto">
            <h2 className="text-title text-on-secondary">Your next event starts here.</h2>
            <p className="text-body text-on-secondary">
              Explore the whole workflow with events and attendees already in place.
            </p>
            <form action={demoLoginAction} className="tablet:self-start">
              <button
                type="submit"
                className="rounded-small bg-primary p-3 text-label text-on-primary transition-colors duration-200 hover:bg-primary/90 active:bg-primary/80"
              >
                Try with a demo account
              </button>
            </form>
          </div>
        </section>
        <section className="p-6 tablet:p-12">
          <div className="flex max-w-296 flex-col gap-6 desktop:mx-auto">
            <h2 className="text-title text-on-surface">A clearer picture after the event</h2>
            <p className="text-body text-on-surface-variant">
              Sample data · See the numbers, then decide what to do next.
            </p>
            <div className="flex flex-col gap-4 rounded-large bg-surface-variant p-4">
              <p className="text-subheadline text-on-surface">Design & coffee · Sample data</p>
              <span className="self-start rounded-small bg-secondary p-3 text-label text-on-surface-variant">
                ✓ Results
              </span>
              <div className="flex flex-col gap-4">
                <p className="text-headline text-on-surface">Event results</p>
                <div className="flex flex-col gap-4 tablet:flex-row">
                  <div className="flex flex-1 flex-col gap-3 rounded-medium border border-outline-variant bg-surface p-6 shadow-card">
                    <p className="text-label text-on-surface">Registered</p>
                    <p className="text-display text-on-surface">150</p>
                    <p className="text-caption text-on-surface-variant">Active registrations</p>
                  </div>
                  <div className="flex flex-1 flex-col gap-3 rounded-medium border border-outline-variant bg-surface p-6 shadow-card">
                    <p className="text-label text-on-surface">Checked in</p>
                    <p className="text-display text-on-surface">128</p>
                    <p className="text-caption text-on-surface-variant">Recorded check-ins</p>
                  </div>
                  <div className="flex flex-1 flex-col gap-3 rounded-medium border border-outline-variant bg-surface p-6 shadow-card">
                    <p className="text-label text-on-surface">No-shows</p>
                    <p className="text-display text-on-surface">22</p>
                    <p className="text-caption text-on-surface-variant">Registered − checked in</p>
                  </div>
                </div>
                <div className="flex flex-col gap-3 rounded-medium border border-outline-variant bg-surface p-6 shadow-card">
                  <p className="text-subheadline text-on-surface">Attendance</p>
                  <p className="text-caption text-on-surface-variant">
                    150 registered · Cancelled registrations excluded
                  </p>
                  <div className="flex flex-col gap-4">
                    <span className="text-label text-on-surface">✓ Checked in · 128 (85%)</span>
                    <span className="relative h-4 rounded-small bg-surface-variant after:absolute after:block after:h-4 after:w-[85%] after:rounded-small after:bg-primary"></span>
                  </div>
                  <div className="flex flex-col gap-4">
                    <span className="text-label text-on-surface">○ No-shows · 22 (15%)</span>
                    <span className="h-4 rounded-small bg-surface-variant after:block after:h-4 after:w-[15%] after:rounded-small after:bg-outline"></span>
                  </div>
                </div>
                <div className="flex flex-col gap-3 rounded-medium border border-outline-variant bg-surface p-6 shadow-card">
                  <p className="text-subheadline text-on-surface">AI summary & insights</p>
                  <p className="text-body text-on-surface-variant">
                    128 of 150 registered attendees checked in (85%). There were 22 no-shows.
                  </p>
                  <p className="text-body text-on-surface-variant">
                    For next time: send a reminder before the event, and use the attendance rate
                    when planning your next venue.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
        <section className="p-6 tablet:p-12">
          <div className="flex max-w-296 flex-col gap-6 desktop:mx-auto">
            <h2 className="text-title text-on-surface" id="team">
              Built by
            </h2>
            <div className="flex flex-col gap-6 tablet:flex-row tablet:flex-wrap desktop:flex-nowrap">
              <div className="flex flex-col gap-4 rounded-large border border-outline-variant bg-surface p-6 tablet:flex-1/3 tablet:grow-0">
                <span className="flex aspect-square w-12 items-center justify-center rounded-full bg-secondary text-label text-on-secondary">
                  1
                </span>
                <p className="text-subheadline text-on-surface">Emmanuel Oduntan</p>
                <div className="flex items-center gap-3">
                  <div className="flex aspect-square w-12 items-center justify-center rounded-small border border-outline-variant bg-surface">
                    <svg
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path d="M7 9H3V21H7V9Z" fill="#145C46" />
                      <path
                        d="M5 6.5C6.10457 6.5 7 5.60457 7 4.5C7 3.39543 6.10457 2.5 5 2.5C3.89543 2.5 3 3.39543 3 4.5C3 5.60457 3.89543 6.5 5 6.5Z"
                        fill="#145C46"
                      />
                      <path
                        d="M11 9.00001H15V11C16 8.00001 21 8.00001 21 13V21H17V14C17 12 15 12 15 14V21H11V9.00001Z"
                        fill="#145C46"
                      />
                    </svg>
                  </div>

                  <div className="flex flex-col">
                    <span className="text-label text-on-surface">LinkedIn</span>
                    <a
                      className="text-caption text-on-surface-variant hover:underline"
                      href="https://linkedin.com/in/oduntane"
                      target="_blank"
                    >
                      https://linkedin.com/in/oduntane
                    </a>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex aspect-square w-12 items-center justify-center rounded-small border border-outline-variant bg-surface">
                    <svg
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M9.00008 18.9999C4.70008 20.3999 4.70008 16.4999 3.00008 15.9999M15.0001 21.9999V18.1299C15.0376 17.6531 14.9732 17.1737 14.8111 16.7237C14.649 16.2737 14.393 15.8634 14.0601 15.5199C17.2001 15.1699 20.5001 13.9799 20.5001 8.51994C20.4998 7.12376 19.9628 5.78114 19.0001 4.76994C19.4559 3.54844 19.4237 2.19829 18.9101 0.999938C18.9101 0.999938 17.7301 0.649938 15.0001 2.47994C12.7081 1.85876 10.2921 1.85876 8.00008 2.47994C5.27008 0.649938 4.09008 0.999938 4.09008 0.999938C3.57645 2.19829 3.54422 3.54844 4.00008 4.76994C3.0302 5.78864 2.4926 7.1434 2.50008 8.54994C2.50008 13.9699 5.80008 15.1599 8.94008 15.5499C8.61107 15.8899 8.35734 16.2953 8.19539 16.7399C8.03343 17.1844 7.96688 17.658 8.00008 18.1299V21.9999"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        stroke="#145C46"
                      />
                    </svg>
                  </div>

                  <div className="flex flex-col">
                    <span className="text-label text-on-surface">GitHub</span>
                    <a
                      className="text-caption text-on-surface-variant hover:underline"
                      href="https://github.com/oduntane"
                      target="_blank"
                    >
                      https://github.com/oduntane
                    </a>
                  </div>
                </div>
              </div>
              <div className="flex flex-col gap-4 rounded-large border border-outline-variant bg-surface p-6 tablet:flex-1/3 tablet:grow-0">
                <span className="flex aspect-square w-12 items-center justify-center rounded-full bg-secondary text-label text-on-secondary">
                  2
                </span>
                <p className="text-subheadline text-on-surface">Stephen Geoffrey</p>
                <div className="flex items-center gap-3">
                  <div className="flex aspect-square w-12 items-center justify-center rounded-small border border-outline-variant bg-surface">
                    <svg
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path d="M7 9H3V21H7V9Z" fill="#145C46" />
                      <path
                        d="M5 6.5C6.10457 6.5 7 5.60457 7 4.5C7 3.39543 6.10457 2.5 5 2.5C3.89543 2.5 3 3.39543 3 4.5C3 5.60457 3.89543 6.5 5 6.5Z"
                        fill="#145C46"
                      />
                      <path
                        d="M11 9.00001H15V11C16 8.00001 21 8.00001 21 13V21H17V14C17 12 15 12 15 14V21H11V9.00001Z"
                        fill="#145C46"
                      />
                    </svg>
                  </div>

                  <div className="flex flex-col">
                    <span className="text-label text-on-surface">LinkedIn</span>
                    <a
                      className="text-caption text-on-surface-variant hover:underline"
                      href="https://www.linkedin.com/in/stephen-geoffrey"
                      target="_blank"
                    >
                      https://www.linkedin.com/in/stephen-geoffrey
                    </a>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex aspect-square w-12 items-center justify-center rounded-small border border-outline-variant bg-surface">
                    <svg
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M9.00008 18.9999C4.70008 20.3999 4.70008 16.4999 3.00008 15.9999M15.0001 21.9999V18.1299C15.0376 17.6531 14.9732 17.1737 14.8111 16.7237C14.649 16.2737 14.393 15.8634 14.0601 15.5199C17.2001 15.1699 20.5001 13.9799 20.5001 8.51994C20.4998 7.12376 19.9628 5.78114 19.0001 4.76994C19.4559 3.54844 19.4237 2.19829 18.9101 0.999938C18.9101 0.999938 17.7301 0.649938 15.0001 2.47994C12.7081 1.85876 10.2921 1.85876 8.00008 2.47994C5.27008 0.649938 4.09008 0.999938 4.09008 0.999938C3.57645 2.19829 3.54422 3.54844 4.00008 4.76994C3.0302 5.78864 2.4926 7.1434 2.50008 8.54994C2.50008 13.9699 5.80008 15.1599 8.94008 15.5499C8.61107 15.8899 8.35734 16.2953 8.19539 16.7399C8.03343 17.1844 7.96688 17.658 8.00008 18.1299V21.9999"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        stroke="#145C46"
                      />
                    </svg>
                  </div>

                  <div className="flex flex-col">
                    <span className="text-label text-on-surface">GitHub</span>
                    <a
                      className="text-caption text-on-surface-variant hover:underline"
                      href="https://github.com/Stephen9883002"
                      target="_blank"
                    >
                      https://github.com/Stephen9883002
                    </a>
                  </div>
                </div>
              </div>
              <div className="flex flex-col gap-4 rounded-large border border-outline-variant bg-surface p-6 tablet:flex-1/3 tablet:grow-0">
                <span className="flex aspect-square w-12 items-center justify-center rounded-full bg-secondary text-label text-on-secondary">
                  3
                </span>
                <p className="text-subheadline text-on-surface">Mahsa Nasiry</p>
                <div className="flex items-center gap-3">
                  <div className="flex aspect-square w-12 items-center justify-center rounded-small border border-outline-variant bg-surface">
                    <svg
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path d="M7 9H3V21H7V9Z" fill="#145C46" />
                      <path
                        d="M5 6.5C6.10457 6.5 7 5.60457 7 4.5C7 3.39543 6.10457 2.5 5 2.5C3.89543 2.5 3 3.39543 3 4.5C3 5.60457 3.89543 6.5 5 6.5Z"
                        fill="#145C46"
                      />
                      <path
                        d="M11 9.00001H15V11C16 8.00001 21 8.00001 21 13V21H17V14C17 12 15 12 15 14V21H11V9.00001Z"
                        fill="#145C46"
                      />
                    </svg>
                  </div>

                  <div className="flex flex-col">
                    <span className="text-label text-on-surface">LinkedIn</span>
                    <a
                      className="text-caption text-on-surface-variant hover:underline"
                      href="https://linkedin.com/in/mahsa-nasiry2009"
                      target="_blank"
                    >
                      https://linkedin.com/in/mahsa-nasiry2009
                    </a>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex aspect-square w-12 items-center justify-center rounded-small border border-outline-variant bg-surface">
                    <svg
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M9.00008 18.9999C4.70008 20.3999 4.70008 16.4999 3.00008 15.9999M15.0001 21.9999V18.1299C15.0376 17.6531 14.9732 17.1737 14.8111 16.7237C14.649 16.2737 14.393 15.8634 14.0601 15.5199C17.2001 15.1699 20.5001 13.9799 20.5001 8.51994C20.4998 7.12376 19.9628 5.78114 19.0001 4.76994C19.4559 3.54844 19.4237 2.19829 18.9101 0.999938C18.9101 0.999938 17.7301 0.649938 15.0001 2.47994C12.7081 1.85876 10.2921 1.85876 8.00008 2.47994C5.27008 0.649938 4.09008 0.999938 4.09008 0.999938C3.57645 2.19829 3.54422 3.54844 4.00008 4.76994C3.0302 5.78864 2.4926 7.1434 2.50008 8.54994C2.50008 13.9699 5.80008 15.1599 8.94008 15.5499C8.61107 15.8899 8.35734 16.2953 8.19539 16.7399C8.03343 17.1844 7.96688 17.658 8.00008 18.1299V21.9999"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        stroke="#145C46"
                      />
                    </svg>
                  </div>

                  <div className="flex flex-col">
                    <span className="text-label text-on-surface">GitHub</span>
                    <a
                      className="text-caption text-on-surface-variant hover:underline"
                      href="https://github.com/mahsanasiry"
                      target="_blank"
                    >
                      https://github.com/mahsanasiry
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
      <footer className="bg-surface p-6 tablet:p-12">
        <div className="flex max-w-296 flex-col gap-6 desktop:mx-auto">
          <span className="text-subheadline text-primary">event planner</span>
          <div className="flex flex-col gap-2">
            <span className="text-label text-on-surface">Project Repo</span>
            <a
              className="text-caption text-on-surface-variant hover:underline"
              href="https://github.com/chingu-voyages/V63-tier2-team-23"
              target="_blank"
            >
              https://github.com/chingu-voyages/V63-tier2-team-23
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
