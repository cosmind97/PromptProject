const API_KEY = "AIzaSyAF8c30V95EcH09nLQtOMZH_CD_3810Ck8";

async function checkModels() {
  // Folosim endpoint-ul v1beta pentru a vedea toate modelele
  const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${API_KEY}`;
  
  try {
    console.log("🔍 Caut modele Gemini disponibile...");
    const response = await fetch(url);
    const data = await response.json();

    if (data.error) {
      console.error("❌ EROARE API:", data.error.message);
      return;
    }

    console.log("✅ Conexiune reușită! Filtrez modelele Gemini...");
    const models = data.models || [];
    
    // Filtrăm doar modelele care au 'gemini' în nume și pot genera text
    const chatModels = models.filter(m => 
      m.name.includes("gemini") && 
      m.supportedGenerationMethods.includes("generateContent")
    );
    
    if (chatModels.length === 0) {
        console.log("⚠️ Niciun model Gemini găsit. Lista brută returnată de Google:");
        // Afișăm primele 5 modele orice ar fi, ca să vedem ce returnează
        console.log(models.slice(0, 5).map(m => m.name));
    } else {
        console.log("🎉 Iată modelele exacte pe care le poți folosi:");
        chatModels.forEach(m => {
          // Curățăm numele (scoatem 'models/' din față)
          const cleanName = m.name.replace('models/', '');
          console.log(`   👉 ${cleanName}`);
        });
    }

  } catch (error) {
    console.error("Eroare rețea:", error);
  }
}

checkModels();