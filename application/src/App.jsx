import { useState } from 'react'
import './App.css'

import { myCollections, deleteCollections, addCollection, othersCollection, aiSuggestion } from './routes';

function App() {
  const [response, setResponse] = useState("Enter a question and I will respond!")
  const [inputText, setInputText] = useState("");
  const [selectedGames, setSelectedGames] = useState([]);

  const [loggedIn, setLoggedIn] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isGuest, setIsGuest] = useState(false);
  const [currentPage, setCurrentPage] = useState("collection");
  const [selectedCollection, setSelectedCollection] = useState("");
  const [selectedCollectionView, setSelectedCollectionView] = useState(null);
  const [newCollection, setNewCollection] = useState("");


  const games = [
  { id: 1, title: "Elden Ring"},
  { id: 2, title: "Baldur's Gate 3"},
  { id: 3, title: "Cyberpunk 2077"},
  { id: 4, title: "Stardew Valley"},];

  const [collections, setCollections] = useState([
  {
    id: 1,
    name: "Favorites",

    games: [
        {
            id: 1,
            title: "Elden Ring",
            review: "Amazing open-world exploration.",
            rating: 5
        },
        {
            id: 2,
            title: "Baldur's Gate 3",
            review: "Fantastic RPG.",
            rating: 4
        }
    ]
}]);

  const publicCollections = [
  {
    id: 1,
    owner: "Alice",
    name: "Commander Deck"
  },
  {
    id: 2,
    owner: "Bob",
    name: "Angel Collection"
  }
];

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
    setSelectedGames((prev) => {
      if (prev.includes(cardId)) {
        return prev.filter((id) => id !== cardId);
      }

      return [...prev, cardId];
    });
  }

  //render my collection
  function renderMyCollection() {

  if (selectedCollectionView) {

    return renderCollectionDetails(
      selectedCollectionView
    );
  }

  return (

    <>
      <h2>My Collections</h2>
      <div className="collection-grid">
        {collections.map((collection) => (

          <div key={collection.id} className="card" onClick={() => setSelectedCollectionView(collection)}>
            <h3>{collection.name}</h3>
            <p>
              {collection.games.length} games
            </p>
          </div>
        ))}
      </div>
    </>
  );
}

//add collection
function createCollection() {

  if (!newCollection.trim()) {
    alert("Please enter a name.");
    return;
  }

  const collection = {
    id: Date.now(),
    name: newCollection,
    games: []
  };

  setCollections([...collections, collection]);

  setNewCollection("");
}

//render add collection
function renderAddCollection() {
  return (
    <>
      <div className="card">
        <h2>Create Collection</h2>
        <input
          type="text"
          placeholder="Collection Name"
          value={newCollection}
          onChange={(e) =>
            setNewCollection(e.target.value)
          }
        />
        <button onClick={createCollection}>
          Create Collection
        </button>
      </div>
      <div className="card">
        <h2>Add Games</h2>
        <select
          value={selectedCollection}
          onChange={(e) =>
            setSelectedCollection(e.target.value)
          }
        >
          <option value="">
            Select Collection
          </option>
          {collections.map((collection) => (
            <option
              key={collection.id}
              value={collection.id}
            >
              {collection.name}
            </option>
          ))}
        </select>
      </div>
      <div className="card-container">
        {games.map((game) => (

          <div
            className="select-card"
            key={game.id}
          >
            <h3>{game.title}</h3>
            <button
              onClick={() =>
                addGameToCollection(game)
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

//delete collection
function deleteCollection(id) {

  setCollections(
    collections.filter(
      (collection) => collection.id !== id
    )
  );
}

//render delete collection
function renderEditCollection() {

  return (
    <>
      <h2>Edit Collections</h2>
      <div className="collection-grid">
        {collections.map((collection) => (
          <div
            key={collection.id}
            className="card">
            <h3>{collection.name}</h3>
            <button className="danger-btn" onClick={() => deleteCollection(collection.id)}>Delete Collection</button>
            <hr />
            {collection.games.map((game) => (
              <div key={game.id} className="game-row">
                <span>{game.title}</span>
                <button
                  className="danger-btn"
                  onClick={() =>
                    removeGame(
                      collection.id,
                      game.id
                    )
                  }
                >Remove</button>
              </div>
            ))}
          </div>
        ))}
      </div>
    </>
  );
}

//renderOthersCollection
function renderOthersCollection() {
  return (
    <>
      <h2>Other Collections</h2>

      {publicCollections.map((collection) => (
        <div
          className="card"
          key={collection.id}
        >
          <h3>{collection.name}</h3>

          <p>Created by {collection.owner}</p>
        </div>
      ))}
    </>
  );
}

//add a game in add
function addGameToCollection(game) {

  if (!selectedCollection) {
    alert("Select a collection.");
    return;
  }

  setCollections(
    collections.map((collection) => {

      if (
        collection.id ===
        Number(selectedCollection)
      ) {

        return {
          ...collection,
          games: [
            ...collection.games,
            {
              ...game,
              review: "",
              rating: 0
            }
          ]
        };
      }

      return collection;
    })
  );
}

//remove a game in edit
function removeGame(
  collectionId,
  gameId
) {

  setCollections(

    collections.map((collection) => {

      if (
        collection.id === collectionId
      ) {

        return {

          ...collection,

          games:
            collection.games.filter(

              (game) =>
                game.id !== gameId

            )

        };
      }

      return collection;

    })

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
        {games.map((game) => (
          <div
            className="select-card"
            key={game.id}
          >
            <input
              type="checkbox"
              className="card-checkbox"
              checked={selectedGames.includes(game.id)}
              onChange={() =>
                handleCheckboxChange(game.id)
              }
            />
            <h3>{game.title}</h3>
          </div>
        ))}
      </div>
    </>
  );
}

//edit review
function updateReview(
  collectionId,
  gameId,
  review,
  rating
) {

  setCollections(
    collections.map((collection) => {
      if (
        collection.id === collectionId
      ) {
        return {
          ...collection,
          games:
            collection.games.map((game) => {
              if (
                game.id === gameId
              ) {
                return {
                  ...game,
                  review,
                  rating
                };
              }
              return game;
            })
        };
      }
      return collection;
    })
  );
}

//review
function renderCollectionDetails(collection) {
  return (
    <>
      <button className="back-btn" onClick={() => setSelectedCollectionView(null)}>
        Back
      </button>
      <h2>{collection.name}</h2>
      {collection.games.map((game) => (
        <div className="card" key={game.id}>

          <h3>{game.title}</h3>
          <p>
            Rating: ⭐ {game.rating}/5
          </p>
          <p>
            Review:{" "}{game.review}
          </p>
        </div>
      ))}
      <button onClick={() => {
        const review = prompt(
          "Enter review",
          game.review
        );
        const rating = prompt(
          "Enter rating 1-5",
          game.rating
        );
        updateReview(
          collection.id,
          game.id,
          review,
          Number(rating)
        );
      }}
    >Edit Review</button>
    </>
  );
}

//page title
function getPageTitle() {

  switch(currentPage) {

    case "collection":
      return "My Collections";

    case "create":
      return "Create /Add Collection";

    case "edit":
      return "Edit Collections";

    case "others":
      return "Others Collections";

    case "ai":
      return "AI Suggestions";

    default:
      return "Game Center";
  }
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
          <li onClick={() => setCurrentPage("create")}>Create / Add Games</li>
          <li onClick={() => setCurrentPage("edit")}>Edit Collection</li>
          <li onClick={() => setCurrentPage("others")}>Others Collections</li>
          <li onClick={() => setCurrentPage("ai")}>Ai Suggestions</li>
        </ul>
      </aside>

      <div className="main-content" id="right_section">

        <nav className="navbar" id="nav">
          <h1 style={{color: '#374151'}}>{getPageTitle()}</h1>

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
            renderAddCollection()}

          {currentPage === "edit" &&
            renderEditCollection()}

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