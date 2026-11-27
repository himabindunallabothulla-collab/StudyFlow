import React from "react";
import { Sparkles } from "lucide-react";

function ComingSoon({ title }) {
  return (
    <div className="coming-soon">
      <div className="coming-icon">
        <Sparkles size={30} />
      </div>

      <h1>{title}</h1>
      <p>
        We're preparing this space for your productivity journey.
        This module will be developed in an upcoming phase.
      </p>

      <span>COMING SOON</span>
    </div>
  );
}

export default ComingSoon;
