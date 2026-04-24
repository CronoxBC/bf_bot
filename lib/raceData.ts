export interface Runner {
  name: string;
  number: number;
  jockey: string;
  trainer: string;
  age: number;
  weight: string;
  odds: string;
  form: string;
  isTip: boolean;
  comment: string;
}

export interface Race {
  time: string;
  venue: string;
  distance: string;
  going: string;
  prize: string;
  runners: Runner[];
}

export interface RaceDay {
  date: string;
  summary: string;
  races: Race[];
}

// Replace this with a DB query or file read when real data is available
export function getTodaysData(): RaceDay {
  return {
    date: new Date().toLocaleDateString("en-GB"),
    summary:
      "Good cards at Kempton, Newmarket and Sandown today. Ground is riding Good to Firm at all three venues after a dry week.",
    races: [
      {
        time: "13:30",
        venue: "Kempton",
        distance: "6f",
        going: "Good to Firm",
        prize: "£6,000",
        runners: [
          {
            name: "Desert Storm",
            number: 1,
            jockey: "Frankie Dettori",
            trainer: "John Gosden",
            age: 4,
            weight: "9-2",
            odds: "2/1",
            form: "1-1-2-1",
            isTip: true,
            comment:
              "Won well last time at Windsor, drops in class today. Dettori booked is a big positive. Should go close.",
          },
          {
            name: "Silver Arrow",
            number: 2,
            jockey: "Ryan Moore",
            trainer: "Aidan O'Brien",
            age: 3,
            weight: "8-11",
            odds: "3/1",
            form: "2-1-3-2",
            isTip: false,
            comment: "Consistent but hasn't won since May. May find Desert Storm too good.",
          },
          {
            name: "Flash Point",
            number: 3,
            jockey: "William Buick",
            trainer: "Charlie Appleby",
            age: 5,
            weight: "9-4",
            odds: "4/1",
            form: "3-2-1-4",
            isTip: false,
            comment: "Ran well two starts ago but disappointing last time. Watch market.",
          },
        ],
      },
      {
        time: "14:05",
        venue: "Newmarket",
        distance: "1m",
        going: "Good to Firm",
        prize: "£12,000",
        runners: [
          {
            name: "Golden Mile",
            number: 1,
            jockey: "Tom Marquand",
            trainer: "William Haggas",
            age: 4,
            weight: "9-0",
            odds: "5/2",
            form: "1-2-1-1",
            isTip: true,
            comment:
              "In career-best form. Won over this course and distance last month. Strong each-way value.",
          },
          {
            name: "Northern Light",
            number: 2,
            jockey: "Oisin Murphy",
            trainer: "Roger Varian",
            age: 5,
            weight: "9-3",
            odds: "3/1",
            form: "1-1-2-3",
            isTip: false,
            comment: "Has gone off the boil slightly but trainer in good form. Could bounce back.",
          },
          {
            name: "Midnight Run",
            number: 3,
            jockey: "Jim Crowley",
            trainer: "Owen Burrows",
            age: 3,
            weight: "8-7",
            odds: "6/1",
            form: "2-3-2-1",
            isTip: false,
            comment: "Improving youngster, ran a big race at Ascot last time. Each-way interest.",
          },
        ],
      },
      {
        time: "14:40",
        venue: "Kempton",
        distance: "1m2f",
        going: "Good to Firm",
        prize: "£8,000",
        runners: [
          {
            name: "Rustic Dream",
            number: 1,
            jockey: "David Egan",
            trainer: "Ed Walker",
            age: 6,
            weight: "9-5",
            odds: "7/2",
            form: "2-1-2-1",
            isTip: true,
            comment:
              "Loves Kempton, proven on this ground. Reliable each-way bet at the price.",
          },
          {
            name: "Amber Wave",
            number: 2,
            jockey: "Silvestre de Sousa",
            trainer: "Marcus Tregoning",
            age: 4,
            weight: "8-13",
            odds: "4/1",
            form: "1-3-4-2",
            isTip: false,
            comment: "Ran well here before but form has been patchy. Better ground should help.",
          },
        ],
      },
      {
        time: "15:15",
        venue: "Newmarket",
        distance: "7f",
        going: "Good to Firm",
        prize: "£15,000",
        runners: [
          {
            name: "Quick Silver",
            number: 1,
            jockey: "Frankie Dettori",
            trainer: "John Gosden",
            age: 3,
            weight: "8-9",
            odds: "6/4",
            form: "1-1-1-2",
            isTip: true,
            comment:
              "Odds-on favourite for good reason. Three wins from four starts, only blip was on soft ground. Banker of the day.",
          },
          {
            name: "Phantom Racer",
            number: 2,
            jockey: "Ryan Moore",
            trainer: "Sir Michael Stoute",
            age: 4,
            weight: "9-1",
            odds: "5/1",
            form: "2-2-1-3",
            isTip: false,
            comment: "Solid performer but facing a well-handicapped rival today.",
          },
        ],
      },
      {
        time: "15:50",
        venue: "Sandown",
        distance: "1m4f",
        going: "Good to Firm",
        prize: "£10,000",
        runners: [
          {
            name: "Steady Compass",
            number: 1,
            jockey: "Harry Bentley",
            trainer: "Ralph Beckett",
            age: 5,
            weight: "9-0",
            odds: "3/1",
            form: "3-1-2-1",
            isTip: true,
            comment:
              "Suited by the step up to 1m4f. Won over course and distance two starts ago. Good each-way option.",
          },
          {
            name: "Iron Duke",
            number: 2,
            jockey: "Andrea Atzeni",
            trainer: "Roger Charlton",
            age: 6,
            weight: "9-2",
            odds: "4/1",
            form: "1-2-3-2",
            isTip: false,
            comment: "Veteran who goes well fresh. Not won for a while but trainer can get them right.",
          },
        ],
      },
    ],
  };
}

export function formatDataAsContext(data: RaceDay): string {
  const lines: string[] = [
    `DATE: ${data.date}`,
    `OVERVIEW: ${data.summary}`,
    "",
  ];

  for (const race of data.races) {
    lines.push(`--- ${race.time} ${race.venue} | ${race.distance} | ${race.going} | Prize: ${race.prize} ---`);
    for (const r of race.runners) {
      lines.push(
        `#${r.number} ${r.name} | Jockey: ${r.jockey} | Trainer: ${r.trainer} | Age: ${r.age} | Wt: ${r.weight} | Odds: ${r.odds} | Form: ${r.form}${r.isTip ? " | ★ TIP" : ""}`
      );
      lines.push(`  → ${r.comment}`);
    }
    lines.push("");
  }

  return lines.join("\n");
}
