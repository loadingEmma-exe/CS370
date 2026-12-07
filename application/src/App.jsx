import { useState } from 'react'
import './App.css'

function App() {
  const [response, setResponse] = useState("Enter a question and I will respond!")
  const [inputText, setInputText] = useState("");
  const [selectedCards, setSelectedCards] = useState([]);

  const [loggedIn, setLoggedIn] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isGuest, setIsGuest] = useState(false);

  const cards =[
    { id: 1, title: "_id", description: "Tempt with Bunnies" },
    { id: 2, title: "_id", description: "Endsong's Eviscerator" },
    { id: 3, title: "-id", description:"Shattered Angel" },
  ]

  //handling login, logout in react return component
function handleLogin() {
  if (username.trim() === "" || password.trim() === "") {
    alert("Please enter a username and password.");
    return;
  }

  // Later you can replace this with a database/API call
  setLoggedIn(true);
}

//handle create account
function handleCreateAccount(){
  if (username.trim() === "" || password.trim() === "") {
    alert("Enter a username and password.");
    return;
  }

  alert(`Account created for ${username}`);
}

//checkbox for search.
  function handleCheckboxChange(cardId) {
    setSelectedCards((prev) => {
      if (prev.includes(cardId)) {
        return prev.filter((id) => id !== cardId);
      }

      return [...prev, cardId];
    });
  }

  //login
  if (!loggedIn) {
    return (
      <div className="login-page">
        <div className="login-card">
          <h1>Game Center</h1>
          <p className="login-subtitle">
            Manage your collection, review your collection
          </p>

          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button className="login-btn" onClick={handleLogin}>
            Login
          </button>

          <button className="create-btn" onClick={handleCreateAccount}>
            Create Account
          </button>

          <button className="guest-btn" onClick={() => {setLoggedIn(true);setIsGuest(true);}}>
            Continue as Guest
          </button>
        </div>
      </div>
    );
  }

  return( //Dashboard
    <>
    <div className="container" id="left_sidebar">
      <aside className="sidebar">
        <div className="logo">
          <h2>Game Center</h2>
        </div>

        <ul className="menu">
          <li onClick={() => setCurrentPage("collection")}>My Collection</li>
          <li onClick={() => setCurrentPage("create")}>Add to Collection</li>
          <li onClick={() => setCurrentPage("edit")}>Edit Collection</li>
          <li onClick={() => setCurrentPage("others")}>Others Collections</li>
        </ul>
      </aside>

      <div className="main-content" id="right_section">

        <nav className="navbar" id="nav">
          <h1 style={{color: '#374151'}}>{isGuest ? "Guest Collection" : `${username}'s Collection`}</h1>

          <div className="nav-links">
            <a href="#">Home</a>
            <a href="#" onClick={(e) => { 
              e.preventDefault();
              setLoggedIn(false);
              setUsername("");
              setPassword("");
              setIsGuest(false);
            }}>Logout</a>
          </div>
        </nav>

        <main className="content" id="content_area">
          <div className="card">
            <h2>Ask Gemini</h2>
            <input type="text" placeholder="Enter Text" value={inputText} onChange={(e) => setInputText(e.target.value)}></input>
            <button onClick={() =>submitToGemini(selectedCards, inputText, setResponse)}>
              Go
            </button>
            <p>{response}</p>
          </div>

          <div className="card-container">
        {cards.map((card) => (
          <div className="select-card" key={card.id}>
            <input
              type="checkbox"
              className="card-checkbox"
              checked={selectedCards.includes(card.id)}
              onChange={() => handleCheckboxChange(card.id)}
            />

            <h3>{card.title}</h3>
            <p>{card.description}</p>
          </div>
        ))}
      </div>

        </main>
      </div>
    </div>
    </>
  );
}

//submit to gemini advice panel
async function submitToGemini( background, userQuestion, setResponse) {

  let instructions = "You are a helpful assistant who is helping users decide on what game they should try next based on what they like. keep responses short with an answer and a justifiation, each being 1-2 sentences."

  const apiKey = "";

  const uri = "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent";

  let backgroundString = background.join("; ")
  const body = {
      systemInstruction: {
          parts: [
              {
                  text: instructions
              }
          ]
      },

      contents: [
          {
              role: "user",
              parts: [
                  {
                      text: backgroundString
                  },
                  {
                      text: userQuestion
                  }
              ]
          }
      ],

      generationConfig: {
          maxOutputTokens: 100,
          temperature: 0
      }
  };

  try {
      const response = await fetch(uri, {
          method: "POST",
          headers: {
              "Content-Type": "application/json",
              "x-goog-api-key": apiKey
          },
          body: JSON.stringify(body)
      });

      const result = await response.json();

      if (!response.ok) {
          throw new Error(result.error?.message || "Gemini API request failed");
      }

      setResponse( result.candidates[0].content.parts
        .map(part => part.text || "")
        .join("")
      )

  } catch (error) {
      console.error("Gemini Error:", error);
      throw error;
  }
}

export default App