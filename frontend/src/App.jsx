import { useEffect, useState } from 'react'
import './App.css'

function App() {
  const [products, setProducts]=useState([]);
  const [categories, setCategories]=useState([]);
  const [selectedCategory , setselectedCategory]=useState("all");

  useEffect(()=>{

    let url= "https://fakestoreapi.com/products";
    if(selectedCategory !== "all"){
      url = `https://fakestoreapi.com/products/category/${selectedCategory}`;
    }

    fetch(url)
    .then((res)=> res.json())
    .then((data) => setProducts(data))
    .catch((err) => console.error(err));
    
  },[selectedCategory]);

  //using another useeffect to fetch categories

  //fetch categories

  useEffect(()=>{
    fetch("https://fakestoreapi.com/products/categories")
    .then((res) => res.json())
    .then((data)=> setCategories(data))
    .catch((err) => console.error(err));
  },[]);



  const styles={
    container:{
      padding:"20px",
     
    },
    grid:{
      display:"grid",
      gridTemplateColumns:"repeat(auto-fit,minmax(250px,1fr))",gap:"20px",
    },
    card:{
      border: "1px solid #ccc",
      borderRadius:"10px",
      padding:"10px",
      textAlign:"center",
      
    },
    image:{
      width:"100%",
      height:"200px",
      objectFit:"contain",
    }
  }

  return (


    <div style={styles.container}>
      <div style={{marginBottom:"20px"}}>
        <select value={selectedCategory}
        onChange={(e)=> setselectedCategory(e.target.value)}>
          <option value="all">All</option>
          {categories.map((cat)=>(
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
      </div>


      <h1 style={{textAlign:"center"}}
      >Fake Store products🏪</h1>
      <br/>
      <br/>

      <div style={styles.grid}>
        {products.map(product=>(
          <div key={product.id} style={styles.card}>
            <img
            src={product.image}
            alt={product.title}
            style={styles.image}
            />

            <h3>{product.title}</h3>
            <p><b>Price: </b>${product.price}</p>

            <p><b>Category: </b>{product.category}</p>

            <p><b>Rating: </b>{product.rating?.rate}⭐({product.rating?.count})</p>

          </div>
        ))}
      </div>

    </div>
  )
}

export default App
