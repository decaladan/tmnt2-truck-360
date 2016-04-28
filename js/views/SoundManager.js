SoundManager = function() {
	/*---------------------------------------------------
		VARIABLES
	--------------------------------------------------*/
	this.soundsData =  settings.sounds;
	this.muted  = false;
	this.dispatcher = new Dispatcher();
	this.init();
};

SoundManager.prototype = {
	
	constructor: SoundManager,

	/*---------------------------------------------------
		INITIALIZER
	--------------------------------------------------*/
	
	init : function(){
		this.soundsData.forEach(this.addSounds.bind(this));
	},

	/*---------------------------------------------------
		EVENT HANDLERS
	--------------------------------------------------*/
	

	/*---------------------------------------------------*/
	addSounds : function(element,index){
		console.log(element.id)
		this[element.id] = new Howl({
			urls:[app.preloader.getAsset(element.id).src],
			format: [element.type],
			volume:element.volume,
			loop:element.loop,
		});

	},

	play : function(id){
		if(!this.muted) this[id].play();
	},
	
	pause : function(id){
		this[id].pause();
	},

	volume : function(id,val){
		this[id].volume(val);
	},
	
	muteAll : function(){
		Howler.mute();
		this.muted = true;
	},

	unMute : function(){
		Howler.unmute();
		this.muted = false;
	},
	
	/*---------------------------------------------------*/

};
