function userForm(req, resp) {
    resp.write(`<form action="/submit" method="post">
        <input type="text" name="username" placeholder="Enter Name"/>
        <input type="text" name="email" placeholder="Enter Email"/>
        <button>Submit</button>
        </form>`)
}
module.exports = userForm;