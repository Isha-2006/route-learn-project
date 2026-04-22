// Map My Uni — AI assistant edge function
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface RoomLite {
  id: string;
  name: string;
  type: string;
  buildingName: string;
  buildingId: string;
  floorName: string;
  floorId: string;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { query, rooms } = await req.json() as { query: string; rooms: RoomLite[] };
    if (!query || !Array.isArray(rooms)) {
      return new Response(JSON.stringify({ error: "query and rooms required" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY missing");

    // Compact catalog for the model
    const catalog = rooms.map((r) =>
      `${r.id} | ${r.name} | type=${r.type} | ${r.buildingName} - ${r.floorName}`
    ).join("\n");

    const system = `You are the Map My Uni campus assistant. You help students find rooms and routes.
You have this catalog of rooms (id | name | type | building - floor):

${catalog}

When the user asks for a place (e.g. "nearest washroom", "where is the library", "route to CSE Lab"),
respond by calling the find_room tool with the best matching room id from the catalog.
Pick the FIRST reasonable match if multiple. Use type filters for "nearest X" queries.
For general chat, just reply normally without calling tools.`;

    const resp = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: system },
          { role: "user", content: query },
        ],
        tools: [{
          type: "function",
          function: {
            name: "find_room",
            description: "Highlight a room on the map and optionally start navigation to it.",
            parameters: {
              type: "object",
              properties: {
                room_id: { type: "string", description: "Exact room id from the catalog" },
                reply: { type: "string", description: "Short friendly reply for the user" },
              },
              required: ["room_id", "reply"],
              additionalProperties: false,
            },
          },
        }],
      }),
    });

    if (resp.status === 429) {
      return new Response(JSON.stringify({ error: "Rate limit. Try again in a moment." }), {
        status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (resp.status === 402) {
      return new Response(JSON.stringify({ error: "AI credits exhausted. Add credits in workspace settings." }), {
        status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (!resp.ok) {
      const t = await resp.text();
      console.error("AI error", resp.status, t);
      return new Response(JSON.stringify({ error: "AI gateway error" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const data = await resp.json();
    const msg = data.choices?.[0]?.message;
    const toolCall = msg?.tool_calls?.[0];

    if (toolCall?.function?.name === "find_room") {
      const args = JSON.parse(toolCall.function.arguments || "{}");
      return new Response(JSON.stringify({
        action: "find_room",
        room_id: args.room_id,
        reply: args.reply || `Found ${args.room_id} for you.`,
      }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    return new Response(JSON.stringify({
      action: "chat",
      reply: msg?.content || "I'm not sure — try asking about a specific room or facility.",
    }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (e) {
    console.error(e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
