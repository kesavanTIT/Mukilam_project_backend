import { createExam } from './src/controllers/examController.js';

const req = {
  body: {
    course: ["JEE Prep"],
    examName: "Test Exam",
    subject: "Math",
    testPart: "Part 1",
    testName: "Test 1",
    eachMark: 1,
    duration: 10,
    negativeMark: 0,
    noOfQuestions: 5,
    examMode: "Standard",
    pdfUrl: "",
    pdfAnswers: ["Option A", "Option A", "Option A", "Option A", "Option A"]
  }
};

const res = {
  status: (code) => ({
    json: (data) => console.log('Status', code, 'Success:', data.id)
  }),
  json: (data) => console.log('Success:', data)
};

const next = (err) => {
  console.error('Next called with error:', err.message);
};

createExam(req, res, next);
