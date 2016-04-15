SoundPlayer = function() {
	/*---------------------------------------------------
		VARIABLES
	--------------------------------------------------*/
	try{
		this.button = document.getElementById("mute-button");
	} catch(err){
		console.log("mute-button is not in documnet. Exit");
		return;
	}
	this.dispatcher = new Dispatcher();
	this.playing = false;
	this.volume = settings.music_volume;
	this.loop = settings.music_loop;
	this.player = new Howl({
		urls:[app.preloader.getAsset('music_mp3').src],
		format: ['mp3'],
		volume:this.volume,
		loop:this.loop
	});
};

SoundPlayer.prototype = {
	
	constructor : SoundPlayer,

	/*---------------------------------------------------
		INITIALIZER
	--------------------------------------------------*/
	init:function(){
		this.bindEvents();
		if(settings.music_on){
			this.play();
		} else {
			console.log('SoundPlayer.js:Music is disabled. Enable in settings.js');
		}
	},


	/*---------------------------------------------------
		SUPPOSED PUBLIC METHODS
	--------------------------------------------------*/
	play:function(event){
		//TODO replace with icon changes
		this.button.innerHTML = "sound on";
		this.player.play();
		this.playing = true;
		this.dispatcher.dispatch("MUSIC_PLAYING");
	},

	pause:function(event){
		this.button.innerHTML = "sound paused";
		this.player.pause();
		this.playing = false;
		this.dispatcher.dispatch("MUSIC_PAUSED");
	},

	mute:function(event){
		this.button.innerHTML = "sound muted";
		this.player.mute();
		this.dispatcher.dispatch("MUSIC_MUTED");
	},

	setVolume:function(val){
		this.player.volume(val);
	},

	/*--------------------------------------------------*/

	/*---------------------------------------------------
		EVENT HANDLERS
	--------------------------------------------------*/

	bindEvents:function(){
		try{
			this.button.addEventListener("click",this.onclick.bind(this));
		} catch(err){
			console.log("mute-button is not in document. addeventlistener failed. Exiting");
			return;
		}
	},

	/*--------------------------------------------------*/

	/*---------------------------------------------------
		FUNCTIONS 
	--------------------------------------------------*/

	onclick:function(){
		if(this.playing){
			this.pause();
		} else {
			this.play();
		}
	}

	/*--------------------------------------------------*/
};
