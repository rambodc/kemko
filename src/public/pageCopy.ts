import { coverageSentences, servicePoints } from "./servicePoints";

const calgaryServicePoint = servicePoints.find((point) => point.id === "calgary");

// Public copy for kemko-ca.web.app, taken from https://www.kemko.ca/ (text as published there).
export const headings = {
  home: { lead: "Advanced solutions", rest: "in specialty chemicals." },
  operations: { lead: "Chemistries for every", rest: "stage of the well." },
  chemicals: { lead: "Specialty chemistry,", rest: "formulated for the field." },
  technology: { lead: "Custom solutions,", rest: "built around your operation." },
  safety: { lead: "Committed to excellence", rest: "in safety." },
  locations: { lead: "Closer to the field.", rest: "Ready for what’s next." },
  contact: { lead: "Bring us the challenge.", rest: "We enjoy new challenges." },
} as const;

export const plainHeading = (heading: { lead: string; rest: string }) => `${heading.lead} ${heading.rest}`;

export const homeEyebrow = "Specialty chemicals for oil and gas";

export const homeLead = "Kemko, a proudly Canadian company, offers a comprehensive line of chemical products and solutions specifically engineered for various segments of the oil and gas industry.";

/** Where Kemko sells: Canada and the United States. Basins are named as where the wells are, not as Kemko offices. */
export const marketsCopy = "Kemko serves oil and gas operators and service companies across Canada and the United States, with chemistry for wells in Western Canada's Montney and Duvernay plays and in US basins such as the Permian, Eagle Ford and Bakken.";

export const aboutCopy = "Kemko, a proudly Canadian company, offers a comprehensive line of chemical products and solutions specifically engineered for various segments of the oil and gas industry. We specialize in designing, formulating, blending, and producing specialty chemicals tailored to the unique and diverse operations of our customers. Our application experts conduct thorough evaluations to develop custom-formulated chemical solutions. By collaborating with an extensive network of technology partners, chemical engineers, and chemists, we provide our customers with the most technologically advanced solutions. We are dedicated to delivering high-quality, cost-effective, innovative, and engineered solutions in a timely, safe, and environmentally responsible manner.";

export const capabilityFacts = [
  ["Design", "Engineered chemistry"],
  ["Formulate", "Custom blends"],
  ["Blend", "Blending facility"],
  ["Produce", "Specialty chemicals"],
] as const;

export const operationsAreas = [
  {
    number: "01",
    eyebrow: "Completion, production and stimulation chemistries",
    title: "Completion, Production and Stimulation Chemistries",
    copy: "Kemko is a premier provider of chemicals, expertise, and application knowledge, dedicated to enhancing the efficiency and profitability of your completions, production and stimulation operations. Our collaborative, on-site approach ensures we meet your requirements without exceeding your budget. As a responsive, local source of high-quality specialty chemistry products, we leverage strategic manufacturing partnerships to offer tailored chemical solutions from around the globe. In the competitive landscape of oil and gas chemical manufacturing and supply, Kemko stands out by delivering cost-effective, customizable, and environmentally friendly chemistry options.",
  },
  {
    number: "02",
    eyebrow: "Water treatment",
    title: "Water Treatment",
    copy: "Recognizing the challenge of obtaining clean source water in the oil and gas industry, Kemko offers advanced water treatment chemicals designed to meet these critical needs efficiently. Our process begins with a thorough analysis of your source water, followed by the development of a detailed strategy to treat and reuse it, ensuring it meets your specific application requirements. This approach not only boosts operational efficiency but also reinforces your commitment to environmental responsibility.",
  },
  {
    number: "03",
    eyebrow: "Drilling fluids",
    title: "Drilling Fluids",
    copy: "For more information please contact a member of our sales team.",
  },
] as const;

export const technologyCustom = {
  eyebrow: "Custom solutions",
  title: "Your local source for custom chemical solutions",
  copy: "Kemko provides the chemicals, expertise and application knowledge to best improve our client’s efficiency and profitability. Our on-site, collaborative approach to developing solutions ensures we exceed your requirements, not your budget.",
  points: [
    "Specializing in Completion, Production and Stimulation chemicals.",
    "Responsive, local source of high-quality specialty chemistry products.",
    "Strategic manufacturing partnerships enable us to offer the best chemical solutions from around the globe, tailored for specific applications.",
    "A strong commitment to environmental responsibility is always a major consideration when developing new products.",
  ],
} as const;

export const technologyExpertise = {
  eyebrow: "Technical expertise",
  title: "Laboratories, scientists and field technicians.",
  copy: "With multiple laboratories, Kemko has the ability to analyze fluid samples and provide fluid recommendations. Kemko has unparalleled technical expertise with scientists, engineers and field technicians that can test and design well servicing fluids specifically for your application.",
} as const;

export const safetyCopy = [
  "Kemko holds the health and safety of its employees and its clients as our top priority. Our stringent policies, procedures, and training, along with our industry-leading tracking and compliance applications help to ensure their safety.",
  "Kemko maintains a valid COR, which certifies the quality of our health and safety programs. We are committed to eliminating workplace injuries and protecting the health of our employees and those of our clients.",
  "Every employee has a responsibility in the company’s health, safety and environmental initiative. Such responsibilities include strict adherence to regulatory requirements and company policy, along with active participation to improve performance. We continually work to identify and correct potential risks to our employees, customers, and the general public. Our HSE policies are continually updated to ensure we continue to remain incident-free.",
] as const;
export const safetyComplianceCopy = "Our clients can confidently evaluate our safety, insurance, quality, and regulatory performance, as we maintain up-to-date compliance data through a variety of safety management systems, including Energy Safety Canada, ComplyWorks, ISNetworld and COR.";

// Same warehouse network as the group's drilling fluids business (Kemko uses the same warehouses).
export const locationsIntro = `These published service points support Alberta drilling fluids programs, with further points in British Columbia and Saskatchewan. ${coverageSentences().join(" ")} Beyond these Western Canadian service points, Kemko supplies products such as Kemko SandWeb to operators and service companies across Canada and the United States. Select any address for the map, then call or open directions. The downtown Calgary office is listed on the contact page. The Calgary card on this page is the southeast service point at ${calgaryServicePoint?.address[0] ?? ""}.`;

export const contactLead = "We want to hear from you! Whether you're interested in our services or simply curious about how we operate, feel free to reach out. We enjoy new challenges!";

export const visibleH1ByPath = {
  "/": plainHeading(headings.home),
  "/operations": plainHeading(headings.operations),
  "/chemicals": plainHeading(headings.chemicals),
  "/technology": plainHeading(headings.technology),
  "/health-safety": plainHeading(headings.safety),
  "/sand-control": "Stop sand. Keep producing.",
  "/chemicals/sandweb": "SandWeb",
  "/locations": plainHeading(headings.locations),
  "/contact-us": plainHeading(headings.contact),
} as const;
