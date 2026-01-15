import { Ollama } from 'ollama';

const ollama = new Ollama({ host: 'http://localhost:11434' });

async function run() {
    const description = "An ecommerce store for shoes with user reviews and inventory management";
    const prompt = `
      You are an expert database architect.
      Generate a valid Prisma schema (schema.prisma) for a startup described as: "${description}".
      
      Requirements:
      1. Use 'postgresql' provider.
      2. Include a 'User' model (id, email, password, role, createdAt).
      3. Do NOT include datasource db block (it will be appended dynamically).
      4. Output ONLY the Prisma model definitions. No markdown ticks.
    `;

    console.log("Sending prompt to Ollama...");
    try {
        const response = await ollama.generate({
            model: 'llama3.1', // verifying if user has llama3 or another model
            prompt: prompt,
            stream: false
        });
        console.log("--- RAW RESPONSE ---");
        console.log(response.response);
        console.log("--- END RAW RESPONSE ---");
    } catch (e) {
        console.error("Error:", e);
    }
}

run();
