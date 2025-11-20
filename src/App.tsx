import "./App.css";
import { Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Charts from "./pages/Charts";
import TablePage from "./pages/TablePage";
import ProblemBank from "./pages/ProblemBank";
import ProblemSolve from "./pages/ProblemSolve";
import WeeklyTests from "./pages/WeeklyTests";
import WeeklyTestSignup from "./pages/WeeklyTestSignup";
import Discussions from "./pages/Discussions";
import DiscussionThread from "./pages/DiscussionThread";
import NewDiscussion from "./pages/NewDiscussion";
import Auth from "./pages/Auth";
import NotFound from "./pages/NotFound";
import SolutionDetail from "./pages/SolutionDetail";

function App() {
  return (
    <div className="App">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/charts" element={<Charts />} />
        <Route path="/table" element={<TablePage />} />
        <Route path="/problems" element={<ProblemBank />} />
        <Route path="/problems/:id" element={<ProblemSolve />} />
        <Route path="/problems/:id/solutions/:solutionId" element={<SolutionDetail />} />
        <Route path="/weekly-tests" element={<WeeklyTests />} />
        <Route path="/weekly-tests/:id/signup" element={<WeeklyTestSignup />} />
        <Route path="/discussions" element={<Discussions />} />
        <Route path="/discussions/new" element={<NewDiscussion />} />
        <Route path="/discussions/:id" element={<DiscussionThread />} />
        <Route path="/auth" element={<Auth />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </div>
  );
}

export default App;
