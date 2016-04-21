YTVID = function(containerID, id, width, height,list, onPlayerReady, onPlayerStateChange) {

    this.containerID = containerID;
    this.id = id;
    this.height = height;
    this.width = width;
    this.dispatcher = new Dispatcher();
    console.log(this.containerID, this.id, this.height,this.width);
    
    this.playerVars = {
        'origin': '',
        'modestbranding': 1,
        'nologo': 1,
        'autoplay': 0,
        'controls': 1,
        'hd': 1,
        'autohide': 1,
        'showinfo': 1,
        'rel': 0,
        'frameborder': 0
    };
    this.muteStart = false;

    this.onPlayerReadyCallback = (onPlayerReady !== undefined) ? onPlayerReady : null;
    this.onPlayerStatusCallback = (onPlayerStateChange !== undefined) ? onPlayerStateChange : null;
    if(list){
        this.playerVars.listType = "playlist";
        this.playerVars.list =  this.id;
    };
    this.player;
    this.ready = false;
};



YTVID.prototype = {

    constructor: YTVID,

    add: function() {

        this.player = new YT.Player(this.containerID, {

            height: this.height,
            width: this.width,

             videoId: this.id,
            

            playerVars: this.playerVars,

            events: {
                'onReady': this.onPlayerReady.bind(this),
                'onStateChange': this.onPlayerStateChange.bind(this),
                'onError' : this.onPLayerError.bind(this)
            }

        });
    },
    onPLayerError:function(event){
    },

    onPlayerReady: function(event) {
        this.ready = true;
        if (this.onPlayerReadyCallback) this.onPlayerReadyCallback(event);
        if (this.muteStart) this.player.mute();
        // console.log("on Player Ready");
    },

    onPlayerStateChange: function(event) {
        if (this.onPlayerStatusCallback) this.onPlayerStatusCallback(event);
    },

    play: function() {
        if (this.ready) this.player.playVideo();
    },

    isPlaying:function(){
        return ((this.player.getPlayerState() === 1) ? true : false);
    },

    seek: function(num) {
       if (this.ready) this.player.seekTo(num);
    },
    
    restart:function(){
        if (this.ready){
            this.player.seekTo(0);
            this.player.playVideo(); 
        } 
    },

    pause: function() {
        if (this.ready) this.player.pauseVideo();
    },
    
    stop : function(){
        if (this.ready) this.player.stopVideo();
    }

};

Function.prototype.bind = function(scope) {
    var _function = this;

    return function() {
        return _function.apply(scope, arguments);
    };

};