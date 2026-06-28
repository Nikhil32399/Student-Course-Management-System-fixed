import React from "react";
import { BrowserRouter as Router } from "react-router-dom";
import MainNavbar from './main/MainNavbar';

function App() {
  return (
    <div className="App">
      <Router>
        <MainNavbar/>
      </Router>
    </div>
  );
}

export default App;
