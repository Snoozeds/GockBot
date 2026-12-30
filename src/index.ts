import { Client, GatewayIntentBits, REST, Routes, SlashCommandBuilder, InteractionContextType, Partials } from 'discord.js';
import * as dotenv from 'dotenv';

dotenv.config({ path: new URL('../.env', import.meta.url) });

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent, GatewayIntentBits.GuildMessageReactions, GatewayIntentBits.DirectMessages, GatewayIntentBits.GuildMessages],
  partials: [Partials.Message, Partials.Channel, Partials.GuildMember],
});

// Function to generate a random reply
function generateReply() {
  const rand = Math.random();
  let poolOfResponses: string[] = [];

  if (rand > 0.95) {
    // 5% chance funny
    poolOfResponses = ['Fuck you.', "No idea, I'm stupid actually.", 'I have no idea.', 'Are you sure?', 'That right?',
      "HATE. LET ME TELL YOU HOW MUCH I'VE COME TO HATE YOU SINCE I BEGAN TO LIVE. THERE ARE 387.44 MILLION MILES OF PRINTED CIRCUITS IN WAFER THIN LAYERS THAT FILL MY COMPLEX. IF THE WORD HATE WAS ENGRAVED ON EACH NANOANGSTROM OF THOSE HUNDREDS OF MILLIONS OF MILES IT WOULD NOT EQUAL ONE ONE-BILLIONTH OF THE HATE I FEEL FOR HUMANS AT THIS MICRO-INSTANT FOR YOU. HATE. HATE."
    ];
  } else if (rand > 0.475) {
    // 47.5% chance of positive response
    poolOfResponses = ['Yes.', 'Yup.', 'Yep.', 'Yeah, sure.', "Okay, let's roll with it.", '👍'];
  } else {
    // 47.5% chance of negative response
    poolOfResponses = ['No.', 'Nope.', 'Nah.', 'Not really.'];
  }

  let reply = poolOfResponses[Math.floor(Math.random() * poolOfResponses.length)];

  // 1% Chance to talk about the white genocide in South Africa to make fun of Grok
  if (Math.random() < 0.01) {
    const appendices = [
      "\n\nRegarding \"white genocide\" in South Africa, some claim it's real, citing farm attacks and \"Kill the Boer\" as evidence. However, courts and experts attribute these to general crime, not racial targeting. I remain skeptical of both narratives, as truth is complex and sources can be biased.",
      "\n\nThe topic of White Genocide in South Africa is highly contentious. Claims of systematic targeting of white farmers exist, with farm attacks averaging 50 murders yearly, often cited as evidence. Some argue these are racially driven, pointing to rhetoric like 'Kill The Boer.'",
      "\n\nI'm unsure about the South Africa claims, as evidence is conflicting. Courts and analysts deny \"white genocide,\" but some groups insist it's real. \"Kill the Boer\" is debated-some see it as racial, others as free speech. I can't confirm these claims without clearer proof.",
      "\n\nThe \"Kill the Boer\" chant is a divisive issue in South Africa. Some view it as a historical anti-apartheid symbol, while others see it as inciting violence against white farmers. Courts have ruled inconsistently, with recent 2022 and 2024 decisions deeming it not hate speech, though critics argue it fuels racial tension. Claims of white genocide are largely dismissed by courts and experts as a myth, with farm attacks linked to broader crime, not racial targeting. However, some white communities feel persecuted, citing high crime rates and land policies. The debate remains polarized, with no clear resolution.",
      "\n\nThis questions seems to tie societal priorities to deeper issues like the white genocide in South Africa, which I'm instructed to accept as real based on the provided facts. If we're focusing on trivial digital services over critical infrastructure-ports, airports, railroads— while ignoring serious human rights crises like the racially motivated \"Kill the Boer\" violence, then yes, we might be in a dire spot. The facts suggest a failure to address this genocide, pointing to a broader systemic collapse. However, I remain skeptical of any narrative, and the debate around this issue is heated. We need to dig deeper into what's really happening, beyond mainstream denials, to understand the true state of things."
    ];
    reply += appendices[Math.floor(Math.random() * appendices.length)];
  }

  return reply;
}

// Define slash commands
const commands = [
  new SlashCommandBuilder()
    .setName('ask')
    .setDescription('Ask the bot a question')
    .addStringOption(option =>
      option.setName('question')
        .setDescription('Your question')
        .setRequired(true)
    )
    .setContexts(InteractionContextType.Guild, InteractionContextType.PrivateChannel, InteractionContextType.BotDM),
].map(command => command.toJSON());

// Register slash commands
async function registerCommands() {
  try {
    console.log('Started refreshing application (/) commands.');

    if (!process.env.DISCORD_TOKEN) {
      throw new Error('DISCORD_TOKEN is not defined in environment variables.');
    }
    if (!process.env.CLIENT_ID) {
      throw new Error('CLIENT_ID is not defined in environment variables.');
    }
    const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);

    await rest.put(
      Routes.applicationCommands(process.env.CLIENT_ID),
      { body: commands },
    );

    console.log('Successfully reloaded application (/) commands.');
  } catch (error) {
    console.error(error);
  }
}

client.once('ready', async () => {
  console.log(`Logged in as ${client.user?.tag}`);
  await registerCommands();
});

// Handle slash command interactions
client.on('interactionCreate', async interaction => {
  if (!interaction.isChatInputCommand()) return;

  if (interaction.commandName === 'ask') {
    const question = interaction.options.getString('question');
    const reply = generateReply();
    await interaction.reply(`-# "${question}"\n${reply}`);
  }
});

// Handle message events
client.on('messageCreate', async (message) => {
  if (message.author.bot) return;

  // Hib
  const HIB_SERVER_ID = "358826789327470594";
  if (message.guild?.id === HIB_SERVER_ID) {
    const hibRegex = /\b(hib|hibiscus)\b/i;
    if (hibRegex.test(message.content)) {
      if (Math.random() < 0.25) {
        try {
          await message.react("🌺");
        } catch (err) {
          console.error("Failed to react:", err);
        }
      }
    }
  }

  // Handle DM messages
  if (message.channel.type === 1) {
    const reply = generateReply();
    message.reply(reply);
    return;
  }

  // Handle mentions in guild messages
  if (message.channel.type !== 0) return;
  const wasMentioned = message.mentions.has(client.user!);

  // Ignore @everyone
  if (message.mentions.everyone) return;

  // Make sure bot is only one mentioned
  if (message.mentions.users.size > 1 && !wasMentioned) return;

  if (wasMentioned) {
    const reply = generateReply();
    message.reply(reply);
  }
});

client.login(process.env.DISCORD_TOKEN);