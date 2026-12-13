import { useState } from "react";

function App() {
  // food is a piece of state: data that, when it changes, should change the page.
  // setFood is the ONLY way to change it. Calling setFood tells React to redraw.
  const [food, setFood] = useState("");

  // The same fetch code as Assignment 8. "/get/food" goes to the same server
  // that sent us this page, so we don't need "http://localhost:3000" in front.
  async function getFood() {
    let response = await fetch("/get/food");
    let data = await response.json();
    setFood(data.name);
  }

  // onClick={getFood} is React's version of addEventListener("click", getFood).
  // {food} puts the current value of food into the page.
  return (
    <div>
      <h1>Hello from React!</h1>
      <button onClick={getFood}>Get a food</button>
      <p>The server says: {food}</p>
    </div>
  );
}

export default App;