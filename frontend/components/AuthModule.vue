<template>
  <div class="hello">
    <h1>Authentication demo</h1>
    <input type="button" @click="sendWebRequest('login', 'post', { username: 'joe_user', userpass: 'joeXXX' })" value="LOGIN with BAD PASS" /> <br/>
    <input type="button" @click="sendWebRequest('login', 'post', { username: 'joe_user', userpass: 'joepass' })" value="LOGIN with GOOD PASS as USER" /> <br/>
    <input type="button" @click="sendWebRequest('login', 'post', { username: 'joe_admin', userpass: 'joepass' })" value="LOGIN with GOOD PASS as ADMIN" /> <br/><br/>
    <input type="button" @click="sendWebRequest('user', 'get')" value="ACCESS /auth/user [only users/admins, no guests]" /> <br/>
    <input type="button" @click="sendWebRequest('admin', 'get')" value="ACCESS /auth/admin [only admins, no users/guests]" /> <br/>
    <input type="button" @click="sendWebRequest('protected', 'get')" value="ACCESS /auth/protected [everyone, different content for admin/user]" /> <br/>
    <input type="button" @click="sendWebRequest('status', 'get')" value="ACCESS /auth/status [return user data]" /> <br/><br/>
    <input type="button" @click="sendWebRequest('logout', 'get')" value="LOGOUT" /> <br/>
  </div>
  
  <div id="response">
	{{ msg }} 
  </div>
</template>

<script>
export default {
  name: 'AuthenticationDemo',
  data () {
    return {
      msg: 'Server responses will be displayed here'
    }
  },
  methods: {
    async sendWebRequest(endpoint, methodParam, bodyObjParam = null) {
      let url = "http://localhost:9000/auth/" + endpoint;
      try {
        const response = await fetch(url, {
            credentials: "include",
            method: methodParam,
            body: bodyObjParam == null ? null : JSON.stringify(bodyObjParam),
        });
        if (!response.ok) {
          throw new Error(`Response status: ${response.status}`);
        }
        const result = await response.json();
        console.log("<FETCH>");
        console.log(result);
        console.log("</FETCH>");
        this.msg = JSON.stringify(result);
        return result;
      } catch (error) {
        this.msg = "ERROR: " + error.message;
      }
    }
  },

}
</script>

<style>
.hello, #response {
	text-align: left;
	padding: 20px;
}
</style>