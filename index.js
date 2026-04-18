"use strict";

/*
 * thelounge-plugin-slapall
 *
 * Registers /slapall. When run in a channel, emits a /me ACTION for every
 * other user in the channel, each with a randomly-chosen absurd weapon.
 *
 * Sends are staggered to stay polite with IRCd flood protection, and the
 * target list is shuffled + capped so big channels don't get you killed by
 * ExcessFlood.
 *
 * Usage:
 *   /slapall                  -> random weapon per target
 *   /slapall <weapon phrase>  -> same weapon for everyone
 *
 * Requires the server to advertise the IRCv3 `echo-message` capability if
 * you want to see your own slaps locally (Cathexis does).
 */

const WEAPONS = [
	"large trout",
	"mechanical keyboard (Cherry MX Blue, of course)",
	"day-old slice of pepperoni pizza",
	"rolled-up stack of RFCs",
	"soggy pool noodle",
	"rubber chicken",
	"frozen salmon",
	"dusty CRT monitor",
	"USB-A cable that only works if you hold it just right",
	"giant foam finger",
	"half-eaten burrito",
	"hardcover copy of 'TCP/IP Illustrated, Volume 1'",
	"VHS tape of Hackers (1995)",
	"Ethernet cable tied into a knot",
	"stapler loaded with backup floppies",
	"sock full of quarters",
	"baguette that's seen better days",
	"printer that only prints cyan",
	"write-protected 3.5\" floppy",
	"novelty oversized pencil",
	"screeching 56k modem",
	"can of expired Mountain Dew Code Red",
	"ergonomic keyboard, used very non-ergonomically",
	"thousand-page printout of a single stack trace",
	"bag of loose keycaps",
	"router with both antennas snapped off",
	"taped-together pair of studio headphones",
	"single wet flip-flop",
	"bucket of cold ramen",
	"Cat5 patch cable whipped like a lash",
	"bag of ancient Cheeto dust",
	"laminated copy of RFC 1459",
	"server rack rail (sharp edges, no padding)",
	"broken fiber patch with the end caps missing",
	"1U pizza box server from 2006",
];

function pickWeapon() {
	return WEAPONS[Math.floor(Math.random() * WEAPONS.length)];
}

function shuffle(arr) {
	const a = arr.slice();
	for (let i = a.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[a[i], a[j]] = [a[j], a[i]];
	}
	return a;
}

// Tuning ---------------------------------------------------------------------
const STEP_MS = 650;       // delay between each ACTION send
const MAX_TARGETS = 25;    // hard cap so big channels don't trigger ExcessFlood
// ---------------------------------------------------------------------------

module.exports = {
	onServerStart: (api) => {
		api.Commands.add("slapall", {
			allowDisconnected: false,
			input: function (network, chan, cmd, args) {
				// Refuse in lobbies, queries, and specials. Channels only.
				if (!chan || chan.type !== "channel") {
					if (network && network.irc && chan && chan.name) {
						// No-op; there's nowhere sensible to slap.
					}
					return;
				}

				if (!network || !network.irc || !network.irc.connected) {
					return;
				}

				const myNick = (network.irc.user && network.irc.user.nick) || "";
				const myNickLower = myNick.toLowerCase();

				const targets = [];
				for (const user of chan.users.values()) {
					if (!user || !user.nick) continue;
					if (user.nick.toLowerCase() === myNickLower) continue;
					targets.push(user.nick);
				}

				if (targets.length === 0) {
					try {
						network.irc.action(
							chan.name,
							"swings wildly at the empty air and feels a profound sense of solitude"
						);
					} catch (_) {}
					return;
				}

				// Optional override: /slapall <weapon phrase>
				const overrideWeapon = args && args.length > 0 ? args.join(" ").trim() : "";

				const ordered = shuffle(targets);
				const capped = ordered.slice(0, MAX_TARGETS);

				let delay = 0;
				for (const nick of capped) {
					const weapon = overrideWeapon || pickWeapon();
					const article = /^[aeiou]/i.test(weapon) ? "an" : "a";
					const line = `slaps ${nick} around a bit with ${article} ${weapon}`;
					setTimeout(() => {
						try {
							if (network.irc && network.irc.connected) {
								network.irc.action(chan.name, line);
							}
						} catch (_) {
							// network may have gone away mid-slap; silently drop
						}
					}, delay);
					delay += STEP_MS;
				}

				if (ordered.length > MAX_TARGETS) {
					const remaining = ordered.length - MAX_TARGETS;
					setTimeout(() => {
						try {
							if (network.irc && network.irc.connected) {
								network.irc.action(
									chan.name,
									`catches their breath — ${remaining} lucky soul${remaining === 1 ? "" : "s"} escaped this round`
								);
							}
						} catch (_) {}
					}, delay);
				}
			},
		});
	},
};
