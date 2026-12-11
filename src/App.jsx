function App (){
  return (
    <> {/*Navbar*/}
    <nav>
      <h2>Pallete</h2>
      <a href="#color">Colors</a>
      <a href="#preview">Preview</a>
      <a href="#typography">typography</a>
    </nav>
    
  
     {/*Hero Section*/}
    <section id="Hero">
      <h1>Design with confidence</h1>
      <p>
        Choose colors,explore typography.Build better design
        </p>
        <button>Get Started</button>
      
       </section>
       {/*Color Section*/}
       <section id="color">
        <h2>Colors</h2>
       </section>

       {/*Preview*/}
       <section id="preview">
        <h2>Preview</h2>
       </section>

       {/*typography*/}
       <section id="typography">
        <h2>Typography</h2>
       </section>
       </>
  )
}
export default App