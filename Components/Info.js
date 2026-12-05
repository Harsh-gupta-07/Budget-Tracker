"use client"
import React,{useState} from "react";
import { AnimatePresence, motion } from "framer-motion";

const tips = [
  [
    {
      head: "Create budget categories",
      p: "Start by setting up categories like Groceries, Rent, Entertainment, etc. Assign a monthly budget amount to each category.",
    },
    {
      head: "Customize your categories",
      p: "Choose an icon for each category so you can spot it at a glance on your dashboard.",
    },
    {
      head: "Monitor budget usage",
      p: "The dashboard will show your progress bars for each category, letting you know how much of your budget you've used.",
    },
  ],
  [
    {
      head: "Record your expenses",
      p: "Add expenses as you make purchases. Enter the amount, date, description, and assign it to a category.",
    },
    {
      head: "Switch between months",
      p: "Budgets reset every month automatically. Pick any past month to see what you spent back then.",
    },
    {
      head: "View spending insights",
      p: "See your spending patterns with charts and graphs on the dashboard. Identify areas where you might be overspending.",
    },
  ],
  [
    {
      head: "Set up payment reminders",
      p: "Create reminders for bills and payments with the amount, due date and how often it repeats: weekly, monthly or yearly.",
    },
    {
      head: "Mark bills as paid",
      p: "One click records the payment as an expense in the right category. Repeating reminders move to their next due date.",
    },
    {
      head: "Stay on top of due dates",
      p: "Your dashboard will show upcoming reminders, so you'll always know what bills are due soon.",
    },
  ],
];

const Info = () => {
  const [tipNum, setTipNum] = useState(0);
  return (
    <>
      <div className="flex flex-col space-y-1.5 p-6 text-center">
        <div className="font-semibold tracking-tight text-2xl">
          How It Works
        </div>
        <div className="text-sm text-gray-500">
          A quick tour before you set up your budget
        </div>
      </div>
      <div className="w-full">
        <div className="mb-4 grid h-10 grid-cols-3 items-center justify-center rounded-lg bg-raised p-1">
          {["Categories", "Expenses", "Reminders"].map((val, ind) => {
            return (
              <button
                key={ind}
                onClick={() => setTipNum(ind)}
                type="button"
                className={`${
                  tipNum === ind ? "bg-black text-white" : "text-zinc-400"
                } inline-flex items-center justify-center rounded-lg px-3 py-1.5 text-sm font-medium transition`}
              >
                {val}
              </button>
            );
          })}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={tipNum}
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -30 }}
          transition={{ duration: 0.3 }}
          className="mb-5 mt-2 space-y-4"
        >
          {tips[tipNum].map((val, ind) => (
            <div key={ind} className="flex items-start space-x-4">
              <div className="w-8 h-8 rounded-full bg-accent/15 flex items-center justify-center flex-shrink-0">
                <span className="font-medium text-accent">{ind + 1}</span>
              </div>
              <div>
                <h3 className="font-medium">{val.head}</h3>
                <p className="text-sm text-muted mt-1">{val.p}</p>
              </div>
            </div>
          ))}
        </motion.div>
      </AnimatePresence>
    </>
  );
};

export default Info;
