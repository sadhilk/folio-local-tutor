const catalog = [
  [
    "Python Programming",
    "Code",
    "Write useful programs, one function at a time.",
    "Python basics|Variables and types|Input and output|Conditions|Loops",
    "Working with data|Lists|Dictionaries|Functions|Reading files",
    "Building programs|Handling errors|Modules|Testing functions|Project: expense tracker",
  ],
  [
    "C Programming",
    "Code",
    "Understand how programs work close to the machine.",
    "Getting started|Compiling a program|Types and variables|Input and output|Control flow",
    "Memory and structure|Arrays|Strings|Pointers|Structs",
    "Practical C|Functions|Dynamic allocation|File handling|Project: student marks calculator",
  ],
  [
    "Statistics",
    "Data",
    "Make sense of uncertainty and variation.",
    "Describing data|Types of data|Mean and median|Variance|Visualizing distributions",
    "Probability|Events and outcomes|Conditional probability|Random variables|Normal distribution",
    "Inference|Sampling|Confidence intervals|Hypothesis tests|Project: analyze a class survey",
  ],
  [
    "SQL",
    "Data",
    "Find answers hiding in relational data.",
    "First queries|Tables and keys|SELECT|Filtering rows|Sorting results",
    "Combining data|Aggregates|GROUP BY|Inner joins|Left joins",
    "Analysis in SQL|Subqueries|Common table expressions|Window functions|Project: shop sales report",
  ],
  [
    "Data Analysis",
    "Data",
    "Turn raw datasets into clear, practical insights.",
    "Exploring data|Reading CSV files|Data frames|Inspecting columns|Summary statistics",
    "Cleaning data|Missing values|Duplicates|Type conversion|Merging datasets",
    "Communicating findings|Grouping records|Designing charts|Interpreting trends|Project: analyze sales data",
  ],
  [
    "Artificial Intelligence",
    "AI",
    "Build systems that search, reason, and decide.",
    "AI foundations|What is AI?|Agents and environments|State spaces|Rules and reasoning",
    "Search and planning|Breadth-first search|Depth-first search|Heuristics|A-star search",
    "Decision making|Game trees|Minimax|Evaluating agents|Project: tic-tac-toe opponent",
  ],
  [
    "Machine Learning",
    "AI",
    "Teach computers to find patterns in examples.",
    "Getting started|What is machine learning?|Features and labels|Supervised learning|Training and testing",
    "Learning algorithms|Linear regression|Classification|Decision trees|Clustering",
    "Model evaluation|Baselines|Overfitting|Evaluation metrics|Project: price predictor",
  ],
  [
    "Data Structures & Algorithms",
    "Code",
    "Choose the right structure and solve problems efficiently.",
    "Core structures|Arrays|Linked lists|Stacks|Queues",
    "Searching and sorting|Linear search|Binary search|Insertion sort|Merge sort",
    "Solving problems|Hash maps|Trees|Time complexity|Project: contact search tool",
  ],
];
export const courses = catalog.map(
  ([name, category, description, ...groups], i) => ({
    id: String(i + 1),
    name,
    category,
    description,
    modules: groups.map((group, m) => {
      const [name, ...topics] = group.split("|");
      return {
        name,
        topics: topics.map((name, t) => ({
          id: [i + 1, m + 1, t + 1].join("-"),
          name,
        })),
      };
    }),
  }),
);
export const topics = courses.flatMap((course) =>
  course.modules.flatMap((module) =>
    module.topics.map((topic) => ({
      ...topic,
      course: course.name,
      module: module.name,
    })),
  ),
);
