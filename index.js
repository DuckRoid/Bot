const {
  Client,
  GatewayIntentBits,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  Events,
  ChannelType,
} = require('discord.js');

// NOTE: It's better to store your token as an environment variable (DISCORD_TOKEN).
// The bot will refuse to run if DISCORD_TOKEN is not set.
const TOKEN = process.env.DISCORD_TOKEN;
if (!TOKEN) {
  throw new Error(
    'DISCORD_TOKEN not set. Please configure the environment variable and restart the bot.'
  );
}

const ROLE_NAME = 'Friends';
const RULES_CHANNEL_NAME = 'rules';

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
  ],
});

client.once(Events.ClientReady, async () => {
  console.log(`Bot logged in as ${client.user.tag}`);

  // Auto-register a /rules command in every guild we are in (useful for dev servers)
  try {
    const commandData = {
      name: 'rules',
      description: 'Send the rules message to the #rules channel.',
    };

    for (const guild of client.guilds.cache.values()) {
      // Use set() to avoid duplicates when restarting the bot.
      await guild.commands.set([commandData]);
    }
  } catch (err) {
    console.error('Erro ao registrar comando /rules:', err);
  }
});

// Quando alguém escreve /rules
client.on(Events.InteractionCreate, async (interaction) => {

  // comando
  if (interaction.isChatInputCommand()) {
    if (interaction.commandName === 'rules') {
      const rulesChannel = interaction.guild.channels.cache.find(
        (c) =>
          c.name === RULES_CHANNEL_NAME &&
          c.type === ChannelType.GuildText
      );

      if (!rulesChannel) {
        return interaction.reply({
          content: `Channel \`#${RULES_CHANNEL_NAME}\` not found.`,
          ephemeral: true,
        });
      }

      const button = new ButtonBuilder()
        .setCustomId('confirm_rules')
        .setLabel('Confirm')
        .setStyle(ButtonStyle.Success);

      const row = new ActionRowBuilder().addComponents(button);

      await rulesChannel.send({
        content: 'Please confirm that you have read all the rules.',
        components: [row],
      });

      await interaction.reply({
        content: `Message sent in <#${rulesChannel.id}>.`,
        ephemeral: true,
      });
    }
  }

  // botão
  if (interaction.isButton()) {
    if (interaction.customId === 'confirm_rules') {

      const member = interaction.member;

      const role = interaction.guild.roles.cache.find(
        r => r.name === ROLE_NAME
      );

      if (!role) {
        return interaction.reply({
          content: 'Role not found.',
          ephemeral: true,
        });
      }

      await member.roles.add(role);

      await interaction.reply({
        content: 'You now have access to Friends channels!',
        ephemeral: true,
      });
    }
  }
});

client.login(TOKEN);