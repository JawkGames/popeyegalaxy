# Popeye Galaxy

Phaser bootstrap, localization, platform, advertising and Android scripts adapted from JawkGames/popeyebugs and JawkGames/popeyerocks.

## Artwork

The cockpit and life portrait are cropped from JawkGames/popeyetank assets/src/hero.png, supplied by the studio and included as assets/src/pilot.png. The sailor design refers to E. C. Segar’s 1929 Thimble Theatre. Additional studio references consulted were popeyebugs assets/src/hero.png, popeyerocks assets/src/ships.png, popeyeburger assets/src/{walk,poses,motion}.png and popeyedigdog tools/kaynak/popeye_ham.png.

Original enemy, boss, hull, pickup and nebula artwork generated with OpenAI image generation. tools/sprites.mjs assembles the ship variants, app icon, game atlas, backgrounds and cover.

## Libraries and sound

Lilita One by Juan Montoreano, SIL Open Font License 1.1, distributed via @fontsource/lilita-one. See lib/Lilita-OFL.txt.

Phaser 4.3.0 by Phaser Studio, MIT. See lib/LICENSE.md and https://www.npmjs.com/package/phaser/v/4.3.0.

Effects from [SFX Kit by Wyzowl](https://github.com/wyzowl/sfx-kit), CC0 1.0. OGG conversions reused from JawkGames/popeyedigdog at 04d817484f50111b106ed4417ac87ad1d29a677d.

File | Source
---|---
pop | pops/pop-large-bubble
squash | impacts/impact-medium-firm
pickup | notifications/notification-success-sparkle
shield | impacts/impact-light-firm
die | notifications/notification-failure-fall
clear | notifications/notification-success-fanfare
click | interface/click-button-medium

orbit.ogg is an original 32-second instrumental loop generated with OpenAI Sound for Popeye Rocks and converted to Ogg Vorbis.
