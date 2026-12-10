// Each row describes what is actually on the floor at this panorama stop.
function room(name, device, discovery, clue, action) {
  return {name, device, discovery, clue, action};
}
const relay = 'Send the spark', pump = 'Prime the pump', lever = 'Push the lever', plate = 'Press the plate', cast = 'Cast the spell';
export const encounters = {
  'snowfall-village': [
    room('The watch-clock', 'dial', 'The village clock has stopped. Its little signal lamp needs the hour before it can warn the watch.', 'The clock ticks and its blue lamp answers.', 'Wake the clock'),
    room('Wraith on the lane', 'wraith', 'A frost wraith drifts across the lane each half-hour. Catch it as the clock strikes.', 'The wraith scatters into snow.', cast),
    room('The quarter-hour construct', 'cog', 'A clockwork creature blocks the lane. Its armour opens at the quarter-hour. Time the dragon’s spell.', 'The construct crumbles into frost.', cast),
    room('The last lamplight', 'relay', 'One lantern still has a spark. Read its dial to pass that spark to the dark lantern beside it.', 'Blue light runs along the wire and the second lantern shines.', relay),
    room('The street sentinel', 'sentinel', 'A sentinel bars the snowy lane. Its guard slips for just one minute on the dial.', 'The sentinel vanishes in a swirl of frost.', cast),
    room('The watchmaker’s wheel', 'transmission', 'A little lever sticks out of a stopped gearbox. Find the hour on its dial to release the handle.', 'The handle catches and both wheels turn.', lever),
    room('The portal keeper', 'cog', 'A cog creature guards the village arch. Set its clock to break the spell that keeps it here.', 'The last guard vanishes and the arch is within reach.', cast),
    room('The village portal', 'portal', 'Beyond the last house stands an empty rune arch. Time three pulses to fill it with light.', 'The runes shine. The wizard follows the dragon into the light.', 'Enter the portal')
  ],
  'glacier-caverns': [
    room('The echo lamps','relay','A weak blue pulse flickers in the cave. Time the signal to light the next lamp.','A second light answers across the stone.',relay),
    room('The frozen courier','cog','A clockwork creature has stolen the miners’ message. Work out the timing to break its guard.','The creature falls and the message is freed.',cast),
    room('Wraith of the thaw','wraith','A wraith drinks the warmth from the cave. Time its feeding spell so the dragon can break it.','The wraith dissolves in the dragon’s breath.',cast),
    room('The meltwater jar','pump','Bubbles creep through a nearly empty jar. Time a burst of magic to bring the pressure up.','Meltwater rises and the gauge swings into the blue.',pump),
    room('The deep sentinel','sentinel','A sentinel guards the pump house. Find the starting time of its patrol to break its spell.','The sentinel vanishes and the pump house is safe.',cast),
    room('Pump house · safety catch','engine-plate','An iron catch pins the pump wheel. Time the night watch, then land on the brass treadle to release it.','The treadle stays down and the pump catch slides free.',plate),
    room('Pump house · feed gears','engine-lever','The wheel is free, but the water pipe is empty. Set the next bell and push the feed lever.','The gears mesh and meltwater climbs the glass.',lever),
    room('Pump house · harbour beacon','engine-core','Water stands ready in the glass. Time the boat signals and send the pump’s charge to the harbour beacon.','The pressure peaks and the harbour beacon shines.','Light the beacon')
  ],
  'frozen-clock-tower': [
    room('The tower clock','dial','A clock stands silent beneath the tower beams. Translate its time to wake the signal lamp.','The dial wakes and the lamp glows blue.','Set the tower clock'),
    room('Dispatch gears','transmission','Two wheels have stopped carrying the tower’s messages. Work out the dispatch time to engage them.','The lever drops and the dispatch wheels catch.',lever),
    room('Quarter-hour guardian','cog','A brass guardian listens for the quarter-hour bell. Time the dragon’s spell for the chime.','The guardian fades on the quarter-hour chime.',cast),
    room('The bell wraith','wraith','A wraith has silenced the bell relay. Time the quarter-hour signal to break its spell.','The wraith dissolves and the bell rings again.',cast),
    room('Spark accumulator','pump','A glass cell feeds the clockwork in batches. Work out its charging time before waking the pump.','The cell fills and the meter climbs.',pump),
    room('Bellkeeper’s engine · latch','engine-plate','A safety bolt holds the Bellkeeper’s dispatch engine still. Find the start of its signal and trip the treadle.','The treadle draws the bolt clear.',plate),
    room('Bellkeeper’s engine · drive','engine-lever','The bolt is clear. Set the next chime to couple the drive wheels to the glass cell.','The drive wheels turn and the cell fills.',lever),
    room('Bellkeeper’s engine · dispatch','engine-core','The dispatch beacon is ready for a rescue plan. Work out the fastest orders for the Bellkeeper’s crew.','The engine flashes the rescue orders to the crew.','Transmit rescue orders')
  ],
  'winter-citadel': [
    room('Calendar clock','dial','The watch clock has lost its place in the week. Find the right day to wake its lamp.','A blue light calls the next watch.','Call the watch'),
    room('Archive signal','relay','A dark archive lamp marks the next opening day. Find the date to send its signal.','The archive lamp shines on the new date.',relay),
    room('February wraith','wraith','A frost wraith guards the winter records. Count past February to break its hold.','The wraith fades and the records are safe.',cast),
    room('The night-watch sentinel','sentinel','A sentinel has trapped the night watch. Time the change of watch to break its guard.','The sentinel falls and the watch is freed.',cast),
    room('The pathfinder lamps','relay','A dim signal waits for a rescue route. Choose the quickest path to send the runners their orders.','The answering lamp signals the route to the runners.',relay),
    room('Royal beacon · interlock','engine-plate','A brass bolt holds the royal rescue beacon shut. Find the last safe start time to release it.','The treadle pulls the bolt from the drive.',plate),
    room('Royal beacon · winding gear','engine-lever','The beacon is unlocked. Count the rescue days to set its winding gear.','The handle engages and power collects in the glass.',lever),
    room('Royal beacon · rescue call','engine-core','The royal beacon holds one final charge. Set the rescue date and departure time to send the call.','The royal beacon flares above the snow. Help is on its way.','Send the rescue call')
  ]
};
export const engineStage = device => ['engine-plate','engine-lever','engine-core'].indexOf(device);

export const dungeonIntroductions={
 'stormheart-citadel':'The sky docks are stranded. Restore the cargo lifts and navigation engines, then unlock the airship departure passage.',
 'cloudspire-observatory':'Climb into the Cloudspire tower and restore its decimal-powered wind machinery to open the exit.',
 'skyforge':'The observatory’s charge engines have stalled. Restore the machines, clear the sky guardians and power the exit portal.',
 'windhaven-village':'Windhaven’s skywalk has fallen silent. Restore the village wind mechanisms, defeat the creatures along the lane and unlock the sealed wind portal.',
 'snowfall-village':'Something’s awry in Frostveil. Strange creatures roam the streets! Clear the village and find the portal into the mountains.',
 'glacier-caverns':'The miners are trapped beneath the glacier. Defeat the creatures in the tunnels and restore the pump house to signal for help.',
 'frozen-clock-tower':'The tower bells have fallen silent. Clear the guardians and restore the dispatch engine so rescue orders can reach the valley.',
 'winter-citadel':'The royal rescue beacon has gone dark. Free the watch, recover the route and bring the beacon back to life.'
};
