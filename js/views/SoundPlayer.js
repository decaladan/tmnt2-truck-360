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
		app.soundManager.play("music_mp3");
		this.playing = true;
		this.dispatcher.dispatch("MUSIC_PLAYING");
	},

	pause:function(event){
		this.button.innerHTML = "sound paused";
		app.soundManager.pause("music_mp3");
		this.playing = false;
		this.dispatcher.dispatch("MUSIC_PAUSED");
	},

	mute:function(event){
		this.button.innerHTML = "sound muted";
		this.player.mute();
		this.dispatcher.dispatch("MUSIC_MUTED");
	},

	setVolume:function(val){
		app.soundManager.volume("music_mp3",val);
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
