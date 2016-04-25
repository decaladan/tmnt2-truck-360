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

	checkVideoSound:function(time,direction){
		time = Number(time.toString().match(/^\d+(?:\.\d{0,1})?/))
		if(direction === 0) return
		var dir  = direction > 0 ? "triggerStart" : "triggerEnd";
		var rate = direction > 0 ? 1 : -1;
		for(var i=0;i<settings.sounds.length;i++){
			if(settings.sounds[i].video360Active){
				if(time == settings.sounds[i][dir]){
					if(! this[settings.sounds[i].id].isPlaying ){
						this[settings.sounds[i].id].rate = rate;
						this[settings.sounds[i].id].play();
					}
				}
			}
		}
	}

	/*---------------------------------------------------*/

};
