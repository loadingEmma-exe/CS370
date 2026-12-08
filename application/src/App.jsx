import { useState, useEffect } from 'react'
import './App.css'

import { login, myCollections, deleteCollections, addCollection, othersCollection, getGames } from './apis.js';

function App() {
  const [response, setResponse] = useState("Enter a question and I will respond!")
  const [inputText, setInputText] = useState("");
  const [selectedGames, setSelectedGames] = useState([]);
  const [isGuest, setIsGuest] = useState(false);
  const [displayName, setDisplayName] = useState("");
  const [loggedIn, setLoggedIn] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("")
  const [userId, setUserId] = useState(null)
  const [currentPage, setCurrentPage] = useState("collection");
  const [refresh, setRefresh] = useState(0)
  const [otherSearch, setOtherSearch] = useState("")
  const [searchedGames, setSearchedGames] = useState("")
  const [myGames, setMyGames] = useState([]);
  const [othersGames, setOthersGames] = useState([])
  const [selectedGame, setSelectedGame] = useState(null);
  const [searchText, setSearchText] = useState("");

  //others collection
  useEffect(() => {
    async function loadOthersCollections() {
      try {
        console.log("othersCollection: ", userId)
        const response = await othersCollection({userId})
        setOthersGames(response.data)
      } catch (error) {
        console.error(error)
      }
    }

    loadOthersCollections()
  }, [userId, refresh])

  //get games from the api
  useEffect(() => {
    if(!userId){
      return;
    }
    async function loadGames() {
      try {
        const response = await getGames({searchText, userId})
        console.log("games:", response)
        setSearchedGames(response.data)
      } catch (error) {
        console.error(error)
      }
    }

    loadGames()
  }, [searchText, refresh, userId]) //empty, runs once and never again since empty. 

  useEffect(() => {
    async function loadCollections() {
      const response = await myCollections({userId})
      console.log("myGames ",response.data)
      setMyGames(response.data)
    }

    loadCollections()
  }, [userId, refresh])

  //handling login, logout in react return component
  async function handleLogin() {
    if (username.trim() === "" || password.trim() === "") {
      alert("Please enter a username and password.");
      return;
    }

    // Later you can replace this with a database/API call
    let result = await login({username, password});
    let user = result.data[0]
    if (user.id){
      setUserId(user.id)
      setDisplayName(user.displayname)
      setLoggedIn(true)
    }else(
      alert('incorrect username or password')
    )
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
    setSelectedGames((prev) => {
      if (prev.includes(cardId)) {
        return prev.filter((id) => id !== cardId);
      }

      return [...prev, cardId];
    });
  }

  //render my collection
  function renderMyCollection() {

    if (selectedGame) {
      return renderGameDetails(selectedGame);
    }

    return (
      <>
        <h2>My Collection</h2>
        <div className="collection-grid">
          {myGames.map((game) => (
            <div
              key={game.id}
              className="collection-card"
              onClick={() =>
                setSelectedGame(game)
              }
            >
              <h3>{game.name}</h3>
              <div>
                {game.average_rating && `Average Rating: ${game.average_rating}`}
              </div>
              <div>
                Number of Ratings: {game.review_count}
              </div>
            </div>
          ))}
        </div>
      </>
    );
  }

//game details
  function renderGameDetails(game) {
    return (
      <>
        <h2>{game.name}</h2>
        <button
          onClick={() =>
            addReview(game.owned_id)
          }
        >
          Add Review
        </button>
        <button
          className="danger-btn"
          onClick={() =>
            removeGame(game.owned_id)
          }
        >
          Remove Game
        </button>
        {game.reviews.length === 0 && (
          <div className="card">
            <p>
            No reviews yet.
            </p>
          </div>
        )}
        {game.reviews.map((review) => (
          <div
            className="card"
            key={review.id}
          >
            <h3>{review.name}</h3>
            <p>
            Rating: {review.rating}/10
            </p>
            <p>
            {review.date}
            </p>
            <p>
            {review.content}
            </p>
          </div>
        ))}
      </>
    );
  }

  //renderOthersCollection
  function renderOthersCollection() {
  return (
    <>
      <h2>Others Collections</h2>
      <input
            type="text"
            placeholder="Search Games or Users"
            value={otherSearch}
            onChange={(e) =>
              setOtherSearch(
                e.target.value
              )
            }
            style={{
              width: "100%",
              maxWidth: "500px",
              fontSize: "1.2rem",
              padding: "12px 16px",
              borderRadius: "8px",
              border: "1px solid #ccc",
              marginBottom: "20px"
            }}
          />
      <div className="others-grid">
        {othersGames.filter(
          (game) =>
            game.name.toLowerCase().includes(otherSearch.toLowerCase()) ||
            game.displayname.toLowerCase().includes(otherSearch.toLowerCase())
        )
        .map((game) => (
          <div
            className="collection-card"
            key={game.owned_id}
          >
            <h3>{game.name}</h3>

            <p>
              <strong>User:</strong> {game.displayname}
            </p>

            <p>
              <strong>Reviews:</strong> {game.review_count || 0}
            </p>

            <p>
              <strong>Average Rating:</strong>{" "}
              {game.average_rating ?? "N/A"}
            </p>
          </div>
        ))}
      </div>
    </>
  );}

  //add game
  async function addGame(game) {
    const exists = myGames.some(
      g => g.name === game.name
    );
    if (exists) {
      return;
    }
    console.log("game: ",game)
    const gameId = game.id
    await addCollection({userId, gameId})
    setRefresh(prev => prev+1);
  }

  //render games
  function renderAddGames() {
    
    const filteredGames =
    searchedGames.filter((game) =>
      game.name
        .toLowerCase()
        .includes(searchText.toLowerCase())
    );

    return (
      <>
        <div className="card">
          <h2>Add Games</h2>
          <input
            type="text"
            placeholder="Search Games"
            value={searchText}
            onChange={(e) =>
              setSearchText(
                e.target.value
              )
            }
            style={{
              width: "100%",
              maxWidth: "500px",
              fontSize: "1.2rem",
              padding: "12px 16px",
              borderRadius: "8px",
              border: "1px solid #ccc",
              marginBottom: "20px"
            }}
          />
        </div>
        <div className="card-container">
          {filteredGames.map((game) => (
            <div
              key={game.id}
              className="select-card"
            >
              <h3>{game.name}</h3>
              <button
                onClick={() =>
                  addGame(game)
                }
              >
                Add Game
              </button>
            </div>
          ))}
        </div>
      </>
    );
  }

  //AI
  function renderAiSuggestions() {
    return (
      <>
        <div className="card">
          <h2>Ask Gemini</h2>
          <input
            type="text"
            placeholder="Enter Text"
            value={inputText}
            onChange={(e) =>
              setInputText(e.target.value)
            }
          />
          <button
            onClick={() =>
              submitToGemini(
                selectedGames,
                inputText,
                setResponse
              )
            }
          >
            Get Recommendation
          </button>
          <p>{response}</p>
        </div>
        <div className="card-container">
          {myGames.map((game) => (
            <div
              className="select-card"
              key={game.id}
            >
              <input
                type="checkbox"
                className="card-checkbox"
                checked={selectedGames.includes(game.name)}
                onChange={() =>
                  handleCheckboxChange(game.name)
                }
              />
              <h3>{game.title}</h3>
            </div>
          ))}
        </div>
      </>
    );
  }

  //page title
  function getPageTitle() {

    switch(currentPage) {

      case "collection":
        return "My Collection";

      case "create":
        return "Add Games";

      case "others":
        return "Others Collections";

      case "ai":
        return "AI Suggestions";

      default:
        return "Game Center";
    }
  }

  //add review
  function addReview(gameId) {
  const review = {
    id: Date.now(),
    rating: Number(prompt("Rating")),
    title: prompt("Title"),
    date: new Date().toLocaleDateString(),
    content: prompt("Review")
  };

  setMyGames(
    myGames.map((game) => {
    if (game.owned_id === gameId) {
      return {
      ...game,
      reviews: [...game.reviews, review]
      };
    }
    return game;
    })
  );
  }

  //remove game
  function removeGame(id) {
  setMyGames(
    myGames.filter(
    (game) =>
      game.owned_id !== id
    )
  );
  setSelectedGame(null);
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
          <li onClick={() => setCurrentPage("create")}>Add Games</li>
          <li onClick={() => setCurrentPage("others")}>Others Collections</li>
          <li onClick={() => setCurrentPage("ai")}>Ai Suggestions</li>
        </ul>
      </aside>

      <div className="main-content" id="right_section">

        <nav className="navbar" id="nav">
          <h1 style={{color: '#374151'}}>{getPageTitle()}</h1>
          <p style={{color: '#6b7280', marginTop: '4px'}}>{isGuest ? "Welcome, Guest" : `Welcome, ${displayName}`}</p>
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

          {currentPage === "collection" &&
            renderMyCollection()}

          {currentPage === "create" &&
            renderAddGames()}

          {currentPage === "others" &&
            renderOthersCollection()}

          {currentPage === "ai" &&
            renderAiSuggestions()}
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